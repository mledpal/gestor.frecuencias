<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

/**
 * Mantiene al día `users.ultima_conexion` mientras se usa la web o la app. Sin
 * esto solo contaría el inicio de sesión, que en la app puede ser de hace meses.
 */
class RegistraActividad
{
    /** Segundos entre dos escrituras del mismo usuario. */
    private const INTERVALO = 300;

    public function handle(Request $request, Closure $next): Response
    {
        // Después de la petición: el usuario lo resuelve el middleware de la ruta.
        $response = $next($request);

        if (Auth::hasUser() && Cache::add('actividad:'.Auth::id(), true, self::INTERVALO)) {
            // Sin pasar por el modelo, para no tocar `updated_at`.
            DB::table('users')->where('id', Auth::id())->update([
                'ultima_conexion' => DB::raw('CURRENT_TIMESTAMP'),
                'aviso_inactividad_en' => null,
            ]);
        }

        return $response;
    }
}
