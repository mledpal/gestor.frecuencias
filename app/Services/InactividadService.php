<?php

namespace App\Services;

use App\Mail\AvisoInactividad;
use App\Models\User;
use Exception;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;

/**
 * Avisos por correo a las cuentas sin uso. Aquí no se elimina ninguna cuenta:
 * lo decide un administrador.
 */
class InactividadService
{
    /** Días sin usar la cuenta para poder avisar. */
    public const DIAS_INACTIVO = 90;

    /** Días que se dan para volver. Copiado en filtrosUsuarios.js. */
    public const DIAS_PLAZO = 30;

    /**
     * Avisa a los usuarios indicados. Se ignoran los administradores, los que
     * se han conectado hace poco y los que ya están avisados.
     *
     * @param  array<int>  $ids
     * @return array{enviados: int, fallidos: int}
     */
    public function avisar(array $ids): array
    {
        $usuarios = User::conResumenAdmin()
            ->whereIn('users.id', $ids)
            ->whereNull('aviso_inactividad_en')
            ->whereRaw('ultima_conexion < CURRENT_TIMESTAMP - INTERVAL '.self::DIAS_INACTIVO.' DAY')
            ->whereDoesntHave('roles', fn ($roles) => $roles->whereIn('roles.id', [1, 2]))
            ->get();

        $enviados = 0;

        foreach ($usuarios as $usuario) {
            try {
                Mail::to($usuario->email)->send(new AvisoInactividad(
                    $usuario,
                    Carbon::parse($usuario->conectado_en),
                    now()->addDays(self::DIAS_PLAZO),
                ));
            } catch (Exception $e) {
                report($e);

                continue;
            }

            User::whereKey($usuario->id)->toBase()->update(['aviso_inactividad_en' => now()]);
            $enviados++;
        }

        return ['enviados' => $enviados, 'fallidos' => $usuarios->count() - $enviados];
    }
}
