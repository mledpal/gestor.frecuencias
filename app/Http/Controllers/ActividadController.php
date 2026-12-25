<?php

namespace App\Http\Controllers;

use App\Models\Contacto;
use App\Services\ActividadService;
use Illuminate\Http\Request;

/**
 * Datos del mapa de calor de escuchas, comunes a la web y a la app. `zona` es
 * la zona horaria de quien lo mira.
 */
class ActividadController extends Controller
{
    public function __construct(private ActividadService $servicio) {}

    public function usuario(Request $request)
    {
        return response()->json($this->servicio->deUsuario($request->user(), $this->zona($request)));
    }

    public function contacto(Request $request, Contacto $contacto)
    {
        $this->authorize('view', $contacto);

        return response()->json($this->servicio->deContacto($contacto, $this->zona($request)));
    }

    private function zona(Request $request): string
    {
        return $request->validate(['zona' => ['nullable', 'timezone:all_with_bc']])['zona'] ?? 'UTC';
    }
}
