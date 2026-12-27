<?php

namespace App\Services;

use App\Events\ComentarioEliminado;
use App\Models\Comentario;
use App\Models\Contacto;
use App\Models\Denuncia;
use App\Models\Mensaje;
use App\Models\User;
use Exception;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * Bloqueos entre usuarios y denuncias de contenido, compartidos por la web y
 * la API.
 */
class ModeracionService
{
    public function bloquear(User $user, User $otro): void
    {
        abort_if($user->is($otro), 422, 'No puedes bloquearte a ti mismo.');

        $user->bloqueados()->syncWithoutDetaching([$otro->id]);
    }

    public function desbloquear(User $user, User $otro): void
    {
        $user->bloqueados()->detach($otro->id);
    }

    /**
     * Usuarios cuyo contenido no debe ver `$user`. El bloqueo es recíproco,
     * salvo para los administradores: si no, bastaría con bloquearlos para
     * escapar de la moderación.
     */
    public function idsOcultos(User $user): Collection
    {
        $bloqueados = DB::table('bloqueos')->where('user_id', $user->id)->pluck('bloqueado_id');

        if ($user->isAdmin || $user->isRoot) {
            return $bloqueados;
        }

        return $bloqueados
            ->merge(DB::table('bloqueos')->where('bloqueado_id', $user->id)->pluck('user_id'))
            ->unique()
            ->values();
    }

    /**
     * Si alguno de los dos ha bloqueado al otro.
     */
    public function hayBloqueo(int $unoId, int $otroId): bool
    {
        return DB::table('bloqueos')
            ->where(fn ($q) => $q->where('user_id', $unoId)->where('bloqueado_id', $otroId))
            ->orWhere(fn ($q) => $q->where('user_id', $otroId)->where('bloqueado_id', $unoId))
            ->exists();
    }

    /**
     * Registra una denuncia. Repetirla mientras sigue pendiente no la duplica.
     */
    public function denunciar(User $user, string $tipo, int $elementoId, string $motivo, ?string $detalle): Denuncia
    {
        $elemento = Denuncia::TIPOS[$tipo]::findOrFail($elementoId);

        // Los mensajes son privados: solo los denuncia quien los recibió.
        abort_if($elemento instanceof Mensaje && $elemento->destinatario_id !== $user->id, 404);
        abort_if($elemento instanceof Contacto && $user->cannot('view', $elemento), 404);

        $autorId = match (true) {
            $elemento instanceof User => $elemento->id,
            $elemento instanceof Mensaje => $elemento->remitente_id,
            default => $elemento->user_id,
        };

        abort_if($autorId === $user->id, 422, 'No puedes denunciar tu propio contenido.');

        $denuncia = Denuncia::firstOrCreate(
            [
                'denunciante_id' => $user->id,
                'tipo' => $tipo,
                'elemento_id' => $elementoId,
                'resuelta_en' => null,
            ],
            [
                'denunciado_id' => $autorId,
                'motivo' => $motivo,
                'detalle' => $detalle,
                'extracto' => $this->extracto($elemento),
            ],
        );

        if ($denuncia->wasRecentlyCreated) {
            $this->avisar();
        }

        return $denuncia;
    }

    public function pendientes(): Collection
    {
        return Denuncia::with('denunciante.roles', 'denunciado.roles')
            ->whereNull('resuelta_en')
            ->oldest()
            ->oldest('id')
            ->limit(200)
            ->get();
    }

    /**
     * Cierra una denuncia y las demás pendientes sobre lo mismo. Con
     * `$eliminar` se borra además el contenido, si todavía existe.
     */
    public function resolver(Denuncia $denuncia, User $admin, bool $eliminar): void
    {
        abort_if($eliminar && $denuncia->tipo === 'usuario', 422, 'Las cuentas se eliminan desde la administración de usuarios.');

        $elemento = $eliminar ? Denuncia::TIPOS[$denuncia->tipo]::find($denuncia->elemento_id) : null;

        DB::transaction(function () use ($denuncia, $admin, $eliminar, $elemento) {
            $elemento?->delete();

            Denuncia::whereNull('resuelta_en')
                ->where('tipo', $denuncia->tipo)
                ->where('elemento_id', $denuncia->elemento_id)
                ->update([
                    'resolucion' => $eliminar ? 'eliminada' : 'descartada',
                    'resuelta_por' => $admin->id,
                    'resuelta_en' => now(),
                ]);
        });

        if ($elemento instanceof Comentario) {
            try {
                broadcast(new ComentarioEliminado($elemento));
            } catch (Exception $e) {
                report($e);
            }
        }
    }

    private function extracto(Comentario|Mensaje|Contacto|User $elemento): string
    {
        return match (true) {
            $elemento instanceof Comentario => $elemento->comentario,
            $elemento instanceof Mensaje => $elemento->mensaje,
            $elemento instanceof Contacto => trim($elemento->nombre."\n".$elemento->observaciones),
            default => $elemento->username,
        };
    }

    /**
     * Correo al responsable, sin datos de la denuncia: se ven en el panel.
     */
    private function avisar(): void
    {
        if (! $correo = config('legal.correo')) {
            return;
        }

        try {
            Mail::raw(
                'Hay una denuncia nueva por revisar en el menú de administración, en «Denuncias»: '.url('/'),
                fn ($mensaje) => $mensaje->to($correo)->subject('Denuncia nueva en Radioescucha'),
            );
        } catch (Exception $e) {
            report($e);
        }
    }
}
