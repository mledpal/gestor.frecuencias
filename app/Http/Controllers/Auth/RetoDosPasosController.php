<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Concerns\CompletaAcceso;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\DosPasosService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Segundo paso del acceso: la contraseña ya es correcta, pero la sesión no se
 * inicia hasta recibir un código válido.
 */
class RetoDosPasosController extends Controller
{
    use CompletaAcceso;

    private const CLAVE = 'dos_pasos.pendiente';

    private const MINUTOS = 10;

    public static function iniciar(Request $request, User $usuario, bool $recordar): RedirectResponse
    {
        $request->session()->regenerate();
        $request->session()->put(self::CLAVE, [
            'id' => $usuario->id,
            'recordar' => $recordar,
            'caduca' => now()->addMinutes(self::MINUTOS)->timestamp,
        ]);

        return redirect()->route('dos_pasos.reto');
    }

    public function create(Request $request): Response|RedirectResponse
    {
        return $this->pendiente($request)
            ? Inertia::render('Auth/RetoDosPasos')
            : redirect()->route('login');
    }

    public function store(Request $request, DosPasosService $dosPasos): RedirectResponse
    {
        $pendiente = $this->pendiente($request);
        $usuario = $pendiente ? User::find($pendiente['id']) : null;

        if (! $usuario) {
            return redirect()->route('login')->with('status', trans('auth.dos_pasos_caducado'));
        }

        $datos = $request->validate(
            ['codigo' => ['required', 'string', 'max:20']],
            ['codigo.required' => 'Escribe el código']
        );

        // Si un administrador la ha desactivado mientras tanto, basta con la contraseña.
        if ($usuario->tieneDosPasos()) {
            $dosPasos->verificar($usuario, $datos['codigo']);
        }

        $request->session()->forget(self::CLAVE);

        return $this->completarAcceso($request, $usuario, $pendiente['recordar']);
    }

    private function pendiente(Request $request): ?array
    {
        $pendiente = $request->session()->get(self::CLAVE);

        return $pendiente && $pendiente['caduca'] > now()->timestamp ? $pendiente : null;
    }
}
