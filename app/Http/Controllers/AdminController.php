<?php

namespace App\Http\Controllers;

use App\Models\Contacto;
use App\Models\TipoCodificacion;
use App\Models\TipoContacto;
use App\Models\User;
use App\Services\InactividadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminController extends Controller
{
    /**
     * Función para mostrar una lista de usuarios
     */
    public function usuarios()
    {
        abort_unless(Auth::user()?->isAdmin, 403);

        $usuarios = User::conResumenAdmin()->get();

        $usuarios = $usuarios->map(function ($usuario) {
            $usuario->isAdmin = $usuario->isAdmin;
            $usuario->isRoot = $usuario->isRoot;
            $usuario->dosPasos = $usuario->tieneDosPasos();
            $usuario->conectado_en = $usuario->conectado_en;

            return $usuario->makeVisible('aviso_inactividad_en');
        });

        return response()->json($usuarios);
    }

    /**
     * Avisa por correo a usuarios inactivos. En lotes pequeños, porque los
     * correos se envían durante la petición.
     */
    public function avisarInactivos(Request $request, InactividadService $inactividad)
    {
        abort_unless(Auth::user()?->isAdmin, 403);

        $datos = $request->validate([
            'ids' => 'required|array|max:10',
            'ids.*' => 'integer',
        ]);

        return response()->json($inactividad->avisar($datos['ids']));
    }

    /**
     * Devuelve las frecuencias (contactos) de un usuario que tienen ubicación GPS,
     * para mostrarlas en un mapa.
     */
    public function frecuenciasUsuario($id)
    {
        abort_unless(Auth::user()?->isAdmin, 403);

        $contactos = Contacto::with('frecuencia', 'localizacion')
            ->where('user_id', $id)
            ->whereHas('localizacion', function ($query) {
                $query->whereNotNull('gps')->where('gps', '!=', '');
            })
            ->get();

        return response()->json($contactos);
    }

    /**
     * Muestra una lista de los tipos de contacto que hay en BBDD
     */
    public function tipos_contacto()
    {
        if (Auth::check() && Auth::user()->isAdmin) {
            $tipos_contacto = TipoContacto::orderBy('nombre', 'asc')->get();

            return response()->json($tipos_contacto);
        } else {
            return redirect('/login');
        }
    }

    /**
     * Muestra una lista de los tipos de codificacion que hay en BBDD
     */
    public function tipos_codificacion()
    {
        if (Auth::check() && Auth::user()->isAdmin) {
            $tipos_codificacion = TipoCodificacion::orderBy('nombre', 'asc')->get();

            return response()->json($tipos_codificacion);
        } else {
            return redirect('/login');
        }
    }
}
