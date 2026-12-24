<?php

namespace App\Services;

use App\Models\User;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use PragmaRX\Google2FA\Google2FA;

/**
 * Verificación en dos pasos con códigos TOTP (Google Authenticator, Authy...)
 * y códigos de recuperación de un solo uso. La comparten la web y la API.
 */
class DosPasosService
{
    public const CODIGOS_RECUPERACION = 8;

    public const MAX_FALLOS = 5;

    public const MINUTOS_BLOQUEO = 10;

    public function __construct(private Google2FA $totp) {}

    /**
     * Secreto pendiente de confirmar. Se conserva entre visitas para que
     * recargar la página no invalide el QR ya escaneado.
     */
    public function secretoPendiente(User $usuario): string
    {
        if (! $usuario->dos_pasos_secreto) {
            $usuario->forceFill(['dos_pasos_secreto' => $this->totp->generateSecretKey(32)])->save();
        }

        return $usuario->dos_pasos_secreto;
    }

    /**
     * QR de alta como data URI, listo para el src de una imagen.
     */
    public function qr(User $usuario): string
    {
        $url = $this->totp->getQRCodeUrl('Radioescucha', $usuario->email, $this->secretoPendiente($usuario));
        $svg = (new Writer(new ImageRenderer(new RendererStyle(220, 2), new SvgImageBackEnd)))->writeString($url);

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }

    /**
     * Activa la verificación si el código corresponde al secreto pendiente.
     * Cierra los accesos anteriores, que solo se validaron con contraseña.
     *
     * @return array<int, string> códigos de recuperación en claro
     */
    public function activar(User $usuario, string $codigo): array
    {
        $paso = $usuario->dos_pasos_secreto && ! $usuario->tieneDosPasos()
            ? $this->pasoValido($usuario->dos_pasos_secreto, $this->normalizar($codigo), 0)
            : null;

        if (! $paso) {
            throw $this->codigoIncorrecto();
        }

        $usuario->forceFill([
            'dos_pasos_activado_en' => now(),
            'dos_pasos_ultimo_paso' => $paso,
            'dos_pasos_fallos' => 0,
            'dos_pasos_bloqueado_hasta' => null,
        ])->save();

        $this->revocarAccesos($usuario);

        return $this->regenerarCodigos($usuario);
    }

    /**
     * @return array<int, string> códigos de recuperación en claro
     */
    public function regenerarCodigos(User $usuario): array
    {
        $codigos = [];

        for ($i = 0; $i < self::CODIGOS_RECUPERACION; $i++) {
            $codigos[] = Str::lower(Str::random(5).'-'.Str::random(5));
        }

        // Solo se guardan los hashes: los códigos se muestran una única vez.
        $usuario->forceFill([
            'dos_pasos_codigos' => array_map(fn ($codigo) => $this->hash($this->normalizar($codigo)), $codigos),
        ])->save();

        return $codigos;
    }

    public function desactivar(User $usuario): void
    {
        $usuario->forceFill([
            'dos_pasos_secreto' => null,
            'dos_pasos_codigos' => null,
            'dos_pasos_activado_en' => null,
            'dos_pasos_ultimo_paso' => 0,
            'dos_pasos_fallos' => 0,
            'dos_pasos_bloqueado_hasta' => null,
        ])->save();
    }

    /**
     * Invalida las cookies "recordarme" y los tokens de la app móvil.
     */
    public function revocarAccesos(User $usuario): void
    {
        $usuario->setRememberToken(Str::random(60));
        $usuario->save();
        $usuario->tokens()->delete();
    }

    /**
     * Comprueba un código TOTP o de recuperación y lo da por gastado.
     *
     * @throws ValidationException si no es válido o hay demasiados fallos
     */
    public function verificar(User $usuario, string $codigo): void
    {
        $codigo = $this->normalizar($codigo);

        // La fila se bloquea para que dos peticiones simultáneas no puedan
        // gastar el mismo código ni saltarse el límite de fallos. El error se
        // lanza fuera de la transacción para no deshacer la cuenta de fallos.
        $error = DB::transaction(function () use ($usuario, $codigo) {
            $fila = User::lockForUpdate()->findOrFail($usuario->id);

            if ($fila->dos_pasos_bloqueado_hasta?->isFuture()) {
                return $this->bloqueado($fila);
            }

            if ($cambios = $this->gastar($fila, $codigo)) {
                $fila->forceFill([...$cambios, 'dos_pasos_fallos' => 0, 'dos_pasos_bloqueado_hasta' => null])->save();

                return null;
            }

            $fallos = $fila->dos_pasos_fallos + 1;
            $bloquear = $fallos >= self::MAX_FALLOS;

            $fila->forceFill([
                'dos_pasos_fallos' => $bloquear ? 0 : $fallos,
                'dos_pasos_bloqueado_hasta' => $bloquear ? now()->addMinutes(self::MINUTOS_BLOQUEO) : null,
            ])->save();

            return $bloquear ? $this->bloqueado($fila) : $this->codigoIncorrecto();
        });

        if ($error) {
            throw $error;
        }

        $usuario->refresh();
    }

    /**
     * Cambios que dejan gastado el código, o null si no es válido.
     */
    private function gastar(User $usuario, string $codigo): ?array
    {
        if (! $usuario->tieneDosPasos()) {
            return null;
        }

        if (preg_match('/^\d{6}$/', $codigo)) {
            $paso = $this->pasoValido($usuario->dos_pasos_secreto, $codigo, $usuario->dos_pasos_ultimo_paso);

            return $paso ? ['dos_pasos_ultimo_paso' => $paso] : null;
        }

        $codigos = $usuario->dos_pasos_codigos ?? [];
        $restantes = array_values(array_diff($codigos, [$this->hash($codigo)]));

        return count($restantes) < count($codigos) ? ['dos_pasos_codigos' => $restantes] : null;
    }

    private function pasoValido(string $secreto, string $codigo, int $ultimoPaso): ?int
    {
        if (! preg_match('/^\d{6}$/', $codigo)) {
            return null;
        }

        // Margen de un intervalo (30 s) por si el reloj del móvil va desfasado.
        return $this->totp->verifyKeyNewer($secreto, $codigo, $ultimoPaso, 1) ?: null;
    }

    private function normalizar(string $codigo): string
    {
        return Str::lower(preg_replace('/[\s-]+/', '', $codigo));
    }

    private function hash(string $codigo): string
    {
        return hash('sha256', $codigo);
    }

    private function codigoIncorrecto(): ValidationException
    {
        return ValidationException::withMessages(['codigo' => trans('auth.dos_pasos_incorrecto')]);
    }

    private function bloqueado(User $usuario): ValidationException
    {
        return ValidationException::withMessages(['codigo' => trans('auth.dos_pasos_bloqueado', [
            'minutos' => max(1, (int) ceil(now()->diffInMinutes($usuario->dos_pasos_bloqueado_hasta))),
        ])]);
    }
}
