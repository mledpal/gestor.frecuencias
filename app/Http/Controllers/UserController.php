<?php

namespace App\Http\Controllers;

use App\Http\Requests\ValidarLocalizacion;
use App\Http\Requests\ValidarUsuario;
use App\Models\Localizacion;
use App\Models\User;
use App\Services\DosPasosService;
use App\Services\ModeracionService;
use Illuminate\Support\Facades\Auth;

class UserController extends Controller
{
    /**
     * Función que sirve para cambiar la localización de un usuario
     * Agrega una nueva si no existe o le asigna una ya existente
     */
    public function updateLocalizacion(ValidarLocalizacion $request)
    {
        if (Auth::check()) {

            $usuario = User::findOrFail(Auth::user()->id);

            // LOCALIZACION

            $localizacion_bus = Localizacion::where('localidad', $request->localidad)->where('provincia', $request->provincia)->where('pais', $request->pais)->where('gps', $request->gps)->first();

            if ($localizacion_bus) { // Si la localización existe en la BBDD

                if ($localizacion_bus->id !== $usuario->localizacion_id) { // Si NO Es la misma localización que tenía guardada
                    $usuario->update(['localizacion_id' => $localizacion_bus->id]);
                } // Si es la misma, no hace nada
            } else { // Si la localización no está guardada , la crea y la asigna
                $nuevaLocalizacion = Localizacion::create([
                    'localidad' => $request->localidad,
                    'provincia' => $request->provincia ?? null,
                    'pais' => $request->pais,
                    'gps' => $request->gps,
                ]);

                $usuario->update([
                    'localizacion_id' => $nuevaLocalizacion->id,
                ]);
            } // FIN  LOCALIZACION

            return back()->with('flash', ['mensaje' => 'Localización actualizada correctamente']);
        } else {
            return route('/login');
        }
    }

    /**
     * Función para buscar usuarios
     */
    public function busqueda(ValidarUsuario $request, ModeracionService $moderacion)
    {
        if (Auth::check()) {

            $usuarios = User::with('roles')->select('id', 'username', 'photo', 'indicativo')->whereNot('id', Auth::id())->whereNotIn('id', $moderacion->idsOcultos(Auth::user()))->orderBy('username', 'asc');

            if (isset($request->usuario)) {
                $usuarios->where('username', 'like', '%'.$request->usuario.'%');
            }

            if (isset($request->localidad)) {
                $usuarios->whereHas('localizacion', function ($query) use ($request) {
                    $query->where('localidad', 'like', '%'.$request->localidad.'%');
                });
            }

            if (isset($request->provincia)) {
                $usuarios->whereHas('localizacion', function ($query) use ($request) {
                    $query->where('provincia', 'like', '%'.$request->provincia.'%');
                });
            }

            if (isset($request->indicativo)) {
                $usuarios->where('indicativo', 'like', '%'.$request->indicativo.'%');
            }

            return response()->json($usuarios->get()->toArray());
        } else {
            return route('login');
        }
    }

    /**
     * Función para recoger la información básica de un usuario por su id
     */
    public function getInfo($id)
    {
        if (Auth::check()) {
            $usuario = User::select('id', 'username', 'photo')->findOrFail($id);

            return $usuario;
        } else {
            return route('login');
        }
    }

    /**
     * Función para eliminar un usuario por su id
     */
    public function eliminar($id)
    {
        abort_unless(Auth::user()?->isAdmin, 403);

        // El usuario con id 1 es el usuario root y no se puede eliminar.
        abort_if($id == 1, 422, 'No se puede eliminar el usuario root.');

        User::findOrFail($id)->delete();

        return response()->json(['mensaje' => 'Usuario eliminado correctamente']);
    }

    /**
     * Función que añade o quita el status de admin de un usuario
     */
    /**
     * Retira la verificación en dos pasos a quien ha perdido el móvil y los
     * códigos de recuperación. Se cierran también sus accesos guardados.
     */
    public function quitarDosPasos(DosPasosService $dosPasos, $id)
    {
        abort_unless(Auth::user()?->isAdmin, 403);

        $usuario = User::with('roles')->findOrFail($id);

        abort_if($usuario->isRoot && ! Auth::user()->isRoot, 403);
        // La propia se gestiona desde el perfil, que pide la contraseña.
        abort_if($usuario->is(Auth::user()), 422, 'Usa tu perfil para cambiar tu propia verificación.');

        $dosPasos->desactivar($usuario);
        $dosPasos->revocarAccesos($usuario);

        return response()->json(['mensaje' => 'Verificación en dos pasos desactivada']);
    }

    public function swapAdmin($id)
    {
        abort_unless(Auth::user()?->isAdmin, 403);

        // El usuario con id 1 es el usuario root y no se le puede quitar el rol.
        abort_if((int) $id === 1, 422, 'No se puede modificar el usuario root.');

        $usuario = User::with('roles')->findOrFail($id);

        $roles = $usuario->roles->pluck('id')->all();
        $roles = $usuario->isAdmin
            ? array_diff($roles, [2])
            : array_merge($roles, [2]);

        $usuario->roles()->sync(array_values(array_unique($roles)));

        return response()->json(['mensaje' => 'Rol actualizado correctamente']);
    }
}
