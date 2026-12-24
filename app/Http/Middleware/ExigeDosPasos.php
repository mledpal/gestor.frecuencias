<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Los administradores no pueden usar la aplicación hasta que activan la
 * verificación en dos pasos. Para el resto de usuarios es opcional.
 */
class ExigeDosPasos
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->debeActivarDosPasos()) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            return response()->json(['message' => trans('auth.dos_pasos_obligatorio')], 403);
        }

        return redirect()->route('dos_pasos');
    }
}
