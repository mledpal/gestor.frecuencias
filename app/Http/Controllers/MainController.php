<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ConstruyeSelectsDeContacto;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

class MainController extends Controller
{
    use ConstruyeSelectsDeContacto;

    public function index()
    {
        if (Auth::check()) {

            // El frontend calcula distancias desde la ubicación del usuario.
            $user = Auth::user()->load('localizacion');

            $campos_select = $this->selectsDeContacto();

            return Inertia::render('Inicio', [
                'canLogin' => Route::has('login'),
                'canRegister' => Route::has('register'),
                'userDB' => $user,
                // 'username' => $user->username,
                'title' => 'Inicio',
                // 'roles' => $roles,
                'selects' => $campos_select,
                'novedades' => [
                    ...NovedadesController::para('web'),
                    'pendientes' => $user->novedades_vistas !== config('novedades.version'),
                ],
            ]);
        } else {
            return redirect('/login');
        }
    }
}
