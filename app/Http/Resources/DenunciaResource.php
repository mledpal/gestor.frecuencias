<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DenunciaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'tipo' => $this->tipo,
            'elemento_id' => $this->elemento_id,
            'motivo' => $this->motivo,
            'detalle' => $this->detalle,
            'extracto' => $this->extracto,
            'created_at' => $this->created_at,
            // Null si quien denunció ya ha borrado su cuenta.
            'denunciante' => $this->denunciante ? new UserResource($this->denunciante) : null,
            'denunciado' => new UserResource($this->denunciado),
        ];
    }
}
