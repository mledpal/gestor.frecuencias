<?php

namespace App\Http\Controllers;

use App\Http\Requests\ValidarDenuncia;
use App\Http\Resources\DenunciaResource;
use App\Http\Resources\UserResource;
use App\Models\Denuncia;
use App\Models\User;
use App\Services\ModeracionService;
use Illuminate\Http\Request;

/**
 * Bloqueos y denuncias. Responde JSON y lo comparten la web y la API. Las
 * rutas de administración van tras `can:admin`.
 */
class ModeracionController extends Controller
{
    public function __construct(private ModeracionService $servicio) {}

    public function bloqueados(Request $request)
    {
        return UserResource::collection($request->user()->bloqueados()->with('roles')->orderBy('username')->get());
    }

    public function bloquear(Request $request, User $usuario)
    {
        $this->servicio->bloquear($request->user(), $usuario);

        return response()->noContent();
    }

    public function desbloquear(Request $request, User $usuario)
    {
        $this->servicio->desbloquear($request->user(), $usuario);

        return response()->noContent();
    }

    public function denunciar(ValidarDenuncia $request)
    {
        $this->servicio->denunciar(
            $request->user(),
            $request->tipo,
            (int) $request->elemento_id,
            $request->motivo,
            $request->detalle,
        );

        return response()->noContent(201);
    }

    public function denuncias()
    {
        return DenunciaResource::collection($this->servicio->pendientes());
    }

    public function resolver(Request $request, Denuncia $denuncia)
    {
        $datos = $request->validate(['eliminar' => 'required|boolean']);

        $this->servicio->resolver($denuncia, $request->user(), (bool) $datos['eliminar']);

        return response()->noContent();
    }
}
