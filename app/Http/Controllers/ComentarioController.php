<?php

namespace App\Http\Controllers;

use App\Events\ComentarioEliminado;
use App\Events\NuevoComentario;
use App\Http\Requests\ValidarComentario;
use App\Models\Comentario;
use App\Services\ModeracionService;
use Exception;
use Illuminate\Support\Facades\Auth;

class ComentarioController extends Controller
{
    /**
     * Función para crear nuevos comentarios
     */
    public function crear(ValidarComentario $request)
    {

        if (Auth::check()) {

            $user = Auth::user();

            $nuevoComentario['user_id'] = $user->id;
            $nuevoComentario['frecuencia_id'] = $request->frecuencia_id;
            $nuevoComentario['comentario'] = $request->comentario;
            $nuevoComentario['localizacion_id'] = $request->localizacion_id ?? null;

            $comentario = Comentario::create($nuevoComentario);

            try {
                broadcast(new NuevoComentario($comentario));
            } catch (Exception $e) {
                report($e);
            }

            return back();
        } else {
            return redirect('/login');
        }
    }

    /**
     * Función para editar un comentario (Sólo Admins o propietarios)
     */
    public function editar(ValidarComentario $request)
    {
        $comentario = Comentario::findOrFail($request->id);

        $this->authorize('update', $comentario);

        $comentario->update([
            'comentario' => $request->comentario,
        ]);

        return back();
    }

    /**
     * Función que devuelve los mensajes solicitadoss
     */
    public function getComentarios(ModeracionService $moderacion, $frecuencia, $localizacion)
    {
        if (Auth::check()) {
            $user = Auth::user();

            unset($comentarios);

            $comentarios = Comentario::with(['user:id,photo,username,indicativo'])->where('frecuencia_id', $frecuencia)->where('localizacion_id', $localizacion)->whereNotIn('user_id', $moderacion->idsOcultos($user))->orderBy('created_at', 'desc')->get()->toArray();

            return response()->json($comentarios);
        } else {
            return redirect('/login');
        }
    }

    /**
     * Función que elimina un comentario dada su id
     */
    public function eliminar($id)
    {
        $comentario = Comentario::findOrFail($id);

        $this->authorize('delete', $comentario);

        $comentario->delete();

        // Se emite DESPUÉS del delete: antes se reutilizaba el evento
        // NuevoComentario y se emitía antes de borrar, así que los
        // suscriptores refrescaban y veían el comentario todavía presente.
        try {
            broadcast(new ComentarioEliminado($comentario));
        } catch (Exception $e) {
            report($e);
        }

        return back();
    }
}
