<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Escucha de un contacto. Quien no es el dueño, aunque sea administrador,
 * solo recibe la fecha y la calidad.
 */
class EscuchaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $esDueno = $this->contacto->user_id === $request->user()?->id;

        return [
            'id' => $this->id,
            'contacto_id' => $this->contacto_id,
            'oida_en' => $this->oida_en,
            'calidad' => $this->calidad,
            $this->mergeWhen($esDueno, fn () => [
                'notas' => $this->notas,
                'gps' => $this->gps,
                'origen' => $this->origen,
            ]),
        ];
    }
}
