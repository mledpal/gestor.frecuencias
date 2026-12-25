<?php

namespace App\Services;

use App\Models\Contacto;
use App\Models\Escucha;
use App\Models\User;
use DateTimeZone;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/**
 * Escuchas agrupadas por día de la semana y hora, para el mapa de calor.
 */
class ActividadService
{
    /**
     * @return array{total: int, celdas: list<list<int>>}
     */
    public function deContacto(Contacto $contacto, string $zona): array
    {
        return $this->agrupar(Escucha::where('contacto_id', $contacto->id), $zona);
    }

    /**
     * @return array{total: int, celdas: list<list<int>>}
     */
    public function deUsuario(User $user, string $zona): array
    {
        return $this->agrupar(Escucha::whereRelation('contacto', 'user_id', $user->id), $zona);
    }

    /**
     * Las celdas son [lunes..domingo][0..23]. La hora se convierte en PHP y no
     * en SQL porque depende del horario de verano de cada fecha, y MySQL puede
     * no tener cargadas las zonas horarias.
     */
    private function agrupar(Builder $consulta, string $zona): array
    {
        $celdas = array_fill(0, 7, array_fill(0, 24, 0));
        $zonaHoraria = new DateTimeZone($zona);
        $total = 0;

        foreach ($consulta->toBase()->select('oida_en')->cursor() as $escucha) {
            $fecha = Carbon::parse($escucha->oida_en, 'UTC')->setTimezone($zonaHoraria);
            $celdas[$fecha->dayOfWeekIso - 1][$fecha->hour]++;
            $total++;
        }

        return ['total' => $total, 'celdas' => $celdas];
    }
}
