<?php

namespace App\Http\Controllers\Concerns;

use App\Enums\Tema;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\DB;

/**
 * Último paso del acceso web, con o sin verificación en dos pasos.
 */
trait CompletaAcceso
{
    protected function completarAcceso(Request $request, User $usuario, bool $recordar): RedirectResponse
    {
        Auth::login($usuario, $recordar);
        $request->session()->regenerate();

        $usuario->ultima_conexion = DB::raw('CURRENT_TIMESTAMP');
        $usuario->ip = $request->ip();
        $usuario->save();

        Cookie::queue(Tema::COOKIE, Tema::deLaPeticion($request)->value, Tema::MINUTOS_COOKIE);

        return redirect('/');
    }
}
