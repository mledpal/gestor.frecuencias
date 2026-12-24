<?php

namespace App\Http\Controllers;

use App\Services\DosPasosService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Alta, baja y códigos de recuperación de la verificación en dos pasos propia.
 */
class DosPasosController extends Controller
{
    public function __construct(private DosPasosService $dosPasos) {}

    public function edit(Request $request): Response
    {
        $usuario = $request->user();
        $activo = $usuario->tieneDosPasos();

        return Inertia::render('Profile/DosPasos', [
            'activo' => $activo,
            'obligatorio' => $usuario->requiereDosPasos(),
            'qr' => $activo ? null : $this->dosPasos->qr($usuario),
            'secreto' => $activo ? null : $this->dosPasos->secretoPendiente($usuario),
            'codigosRestantes' => count($usuario->dos_pasos_codigos ?? []),
            // Solo llegan justo después de generarlos.
            'codigos' => session('dos_pasos_codigos'),
        ]);
    }

    public function activar(Request $request): RedirectResponse
    {
        $this->validarPassword($request, ['codigo' => ['required', 'string', 'max:20']]);

        $usuario = $request->user();
        $codigos = $this->dosPasos->activar($usuario, $request->codigo);

        // Activarla invalida las cookies "recordarme"; la de este equipo se renueva.
        if ($request->cookies->has(Auth::guard('web')->getRecallerName())) {
            Auth::guard('web')->login($usuario, true);
        }

        return redirect()->route('dos_pasos')->with('dos_pasos_codigos', $codigos);
    }

    public function codigos(Request $request): RedirectResponse
    {
        $this->validarPassword($request);

        abort_unless($request->user()->tieneDosPasos(), 409);

        return redirect()->route('dos_pasos')
            ->with('dos_pasos_codigos', $this->dosPasos->regenerarCodigos($request->user()));
    }

    public function desactivar(Request $request): RedirectResponse
    {
        $this->validarPassword($request);

        $this->dosPasos->desactivar($request->user());

        return redirect()->route('dos_pasos');
    }

    private function validarPassword(Request $request, array $reglas = []): void
    {
        $request->validate(
            ['password' => ['required', 'current_password'], ...$reglas],
            [
                'password.required' => 'Escribe tu contraseña',
                'password.current_password' => trans('auth.password'),
                'codigo.required' => 'Escribe el código',
            ]
        );
    }
}
