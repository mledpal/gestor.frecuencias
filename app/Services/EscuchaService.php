<?php

namespace App\Services;

use App\Models\Contacto;
use App\Models\Escucha;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Historial de escuchas de un contacto, común a la web y a la API móvil.
 */
class EscuchaService
{
    public const POR_PAGINA = 20;

    /** Dos toques del botón en menos de estos segundos cuentan como uno. */
    private const SEGUNDOS_REPETIDA = 10;

    /**
     * Escuchas del contacto, de la más reciente a la más antigua.
     */
    public function listar(Contacto $contacto): LengthAwarePaginator
    {
        $pagina = $contacto->escuchas()
            ->orderByDesc('oida_en')
            ->orderByDesc('id')
            ->paginate(self::POR_PAGINA);

        // El recurso necesita saber de quién es el contacto.
        $pagina->getCollection()->each->setRelation('contacto', $contacto);

        return $pagina;
    }

    /**
     * Registra una escucha. Sin `oida_en` es un «lo acabo de oír»: se usa la
     * hora del servidor y, si es un toque repetido, se devuelve la anterior.
     * Con notas nunca se considera repetida, para no perderlas. Un `uuid` ya
     * registrado es un reenvío de la app o del receptor SDR y devuelve la
     * misma escucha.
     *
     * @param  array<string, mixed>  $datos
     */
    public function registrar(Contacto $contacto, array $datos): Escucha
    {
        return DB::transaction(function () use ($contacto, $datos) {
            // Bloquea el contacto para que dos toques simultáneos no se cuelen.
            Contacto::whereKey($contacto->id)->lockForUpdate()->first();

            if (isset($datos['uuid'])) {
                $reenviada = $contacto->escuchas()->where('uuid', $datos['uuid'])->first();

                if ($reenviada) {
                    return $reenviada->setRelation('contacto', $contacto);
                }
            }

            if (! isset($datos['oida_en']) && ! isset($datos['notas'])) {
                $repetida = $contacto->escuchas()
                    ->where('origen', Escucha::ORIGEN_MANUAL)
                    ->where('oida_en', '>', now()->subSeconds(self::SEGUNDOS_REPETIDA))
                    ->where('oida_en', '<=', now())
                    ->latest('oida_en')
                    ->first();

                if ($repetida) {
                    return $repetida->setRelation('contacto', $contacto);
                }
            }

            $datos['oida_en'] ??= now();
            $datos['origen'] ??= Escucha::ORIGEN_MANUAL;

            return $contacto->escuchas()->create($this->enUtc($datos))->setRelation('contacto', $contacto);
        });
    }

    /**
     * Cambia solo los datos recibidos.
     *
     * @param  array<string, mixed>  $datos
     */
    public function actualizar(Escucha $escucha, array $datos): Escucha
    {
        $escucha->update($this->enUtc($datos));

        return $escucha;
    }

    /**
     * Eloquent guarda la hora tal cual, sin convertir su zona horaria.
     *
     * @param  array<string, mixed>  $datos
     * @return array<string, mixed>
     */
    private function enUtc(array $datos): array
    {
        if (isset($datos['oida_en'])) {
            $datos['oida_en'] = Carbon::parse($datos['oida_en'])->utc();
        }

        return $datos;
    }
}
