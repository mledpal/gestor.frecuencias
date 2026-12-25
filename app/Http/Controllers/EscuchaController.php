<?php

namespace App\Http\Controllers;

use App\Http\Requests\ValidarEscucha;
use App\Http\Resources\EscuchaResource;
use App\Models\Contacto;
use App\Models\Escucha;
use App\Services\EscuchaService;

/**
 * Historial de escuchas. Responde siempre en JSON y lo comparten las rutas
 * AJAX de la web y la API móvil.
 */
class EscuchaController extends Controller
{
    public function __construct(private EscuchaService $servicio) {}

    public function index(Contacto $contacto)
    {
        $this->authorize('view', $contacto);

        return EscuchaResource::collection($this->servicio->listar($contacto));
    }

    /**
     * 201 si se registra; 200 con la escucha anterior si es un toque repetido.
     */
    public function store(ValidarEscucha $request, Contacto $contacto)
    {
        $this->authorize('update', $contacto);

        return new EscuchaResource($this->servicio->registrar($contacto, $request->validated()));
    }

    public function update(ValidarEscucha $request, Escucha $escucha)
    {
        $this->authorize('update', $escucha);

        return new EscuchaResource($this->servicio->actualizar($escucha, $request->validated()));
    }

    public function destroy(Escucha $escucha)
    {
        $this->authorize('delete', $escucha);

        $escucha->delete();

        return response()->noContent();
    }
}
