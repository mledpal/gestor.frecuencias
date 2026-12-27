<?php

use App\Http\Controllers\ActividadController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\ComentarioController;
use App\Http\Controllers\ContactoController;
use App\Http\Controllers\EscuchaController;
use App\Http\Controllers\ExportarController;
use App\Http\Controllers\MainController;
use App\Http\Controllers\MensajeController;
use App\Http\Controllers\ModeracionController;
use App\Http\Controllers\NovedadesController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TiposCodificacionController;
use App\Http\Controllers\TiposContactoController;
use App\Http\Controllers\UserController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::middleware(['auth', 'dos_pasos'])->group(function () {

    Route::controller(ProfileController::class)->group(function () {
        Route::get('/profile', 'edit')->name('profile.edit');
        Route::patch('/profile', 'update')->name('profile.update');
        Route::patch('/profile/tema', 'tema')->name('profile.tema');
        Route::post('/profile/upload', 'upload')->name('profile.upload');
        Route::delete('/profile', 'destroy')->name('profile.destroy');
    });

    Route::controller(AdminController::class)->group(function () {
        Route::get('admin/usuarios', 'usuarios')->name('admin_usuarios');
        Route::post('admin/usuarios/avisar', 'avisarInactivos')->name('admin_usuarios_avisar');
        Route::get('admin/usuarios/{id}/frecuencias', 'frecuenciasUsuario')->name('admin_usuario_frecuencias');
        Route::get('admin/tipos_contacto', 'tipos_contacto')->name('admin_tipos_contacto');
        Route::get('admin/tipos_codificacion', 'tipos_codificacion')->name('admin_tipos_codificacion');
    });

    Route::controller(UserController::class)->group(function () {
        Route::post('user/busqueda', 'busqueda')->name('usuario_busqueda');
        Route::get('user/{id}/getInfo', 'getInfo')->name('usuario_informacion');
        Route::delete('user/{id}/delete', 'eliminar')->name('usuario_eliminar');
        Route::post('/user/{id}/swapAdmin', 'swapAdmin')->name('usuario_swap_admin');
        Route::post('/user/{id}/quitarDosPasos', 'quitarDosPasos')->name('usuario_quitar_dos_pasos');
    });

    Route::controller(MensajeController::class)->group(function () {
        Route::post('mensajes/enviar', 'enviarMensaje')->name('enviar_mensaje');
        Route::get('mensajes/recuperar', 'getConversaciones')->name('todas_conversaciones');
        Route::get('mensajes/{destinoId}/recuperar', 'recuperarConversacion')->name('recuperar_conversacion');
        Route::delete('mensajes/{id}/delete', 'borrarConversacion')->name('borrar_conversacion');
    });

    Route::controller(ModeracionController::class)->group(function () {
        Route::get('ajax/bloqueados', 'bloqueados')->name('bloqueados');
        Route::post('ajax/usuario/{usuario}/bloqueo', 'bloquear')->name('usuario_bloquear');
        Route::delete('ajax/usuario/{usuario}/bloqueo', 'desbloquear')->name('usuario_desbloquear');
        Route::post('ajax/denuncia', 'denunciar')->middleware('throttle:20,1')->name('denuncia_crear');

        Route::middleware('can:admin')->group(function () {
            Route::get('admin/denuncias', 'denuncias')->name('admin_denuncias');
            Route::post('admin/denuncias/{denuncia}', 'resolver')->name('admin_denuncia_resolver');
        });
    });

    Route::controller(TiposContactoController::class)->group(function () {
        Route::post('tipo_contacto/nuevo', 'crear')->name('nuevo_tipo_contacto');
        Route::post('tipo_contacto/{id}/editar', 'editar')->name('editar_tipo_contacto');
        Route::post('tipo_contacto/{id}/eliminar', 'eliminar')->name('eliminar_tipo_contacto');
    });

    Route::controller(TiposCodificacionController::class)->group(function () {
        Route::post('tipo_codificacion/nuevo', 'crear')->name('nuevo_tipo_codificacion');
        Route::post('tipo_codificacion/{id}/editar', 'editar')->name('editar_tipo_codificacion');
        Route::delete('tipo_codificacion/{id}/eliminar', 'eliminar')->name('eliminar_tipo_codificacion');
    });

    Route::controller(MainController::class)->group(function () {
        Route::get('/', 'index')->name('index');
    });

    Route::controller(ContactoController::class)->group(function () {
        Route::post('contacto/crear', 'crear')->name('contacto_crear');
        Route::post('contacto/{id}/eliminar', 'eliminar')->name('contacto_eliminar');
        Route::get('ajax/contacto/get', 'getContacts')->name('contacto_get');
        Route::get('ajax/contacto/{id}', 'getContactInfo')->name('contacto_info');
        Route::post('ajax/contacto/{id}', 'actualizar')->name('contacto_actualizar');
        Route::post('/', 'busqueda')->name('contacto_busqueda');
    });

    Route::controller(EscuchaController::class)->group(function () {
        Route::get('ajax/contacto/{contacto}/escuchas', 'index')->name('escuchas');
        Route::post('ajax/contacto/{contacto}/escuchas', 'store')->name('escucha_crear');
        Route::post('ajax/escucha/{escucha}', 'update')->name('escucha_editar');
        Route::delete('ajax/escucha/{escucha}', 'destroy')->name('escucha_eliminar');
    });

    Route::controller(ActividadController::class)->group(function () {
        Route::get('ajax/actividad', 'usuario')->name('actividad');
        Route::get('ajax/contacto/{contacto}/actividad', 'contacto')->name('contacto_actividad');
    });

    Route::controller(ExportarController::class)->group(function () {
        Route::get('ajax/exportar', 'resumen')->name('exportar_resumen');
        Route::get('exportar/{formato}', 'descargar')->whereIn('formato', ['chirp', 'adif'])->name('exportar');
    });

    Route::post('novedades/vistas', [NovedadesController::class, 'vistas'])->name('novedades_vistas');

    Route::controller(ComentarioController::class)->group(function () {
        Route::post('comentario/crear', 'crear')->name('comentario_crear');
        Route::post('comentario/{id}/editar', 'editar')->name('comentario_editar');
        Route::get('/comentario/{frecuencia}/{localizacion}', 'getComentarios')->name('comentario_fetch');
        Route::delete('/comentario/{id}/eliminar', 'eliminar')->name('comentario_eliminar');
    });
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'dos_pasos', 'verified'])->name('dashboard');

// Públicas: Google Play y quien aún no tiene cuenta deben poder leerlas.
foreach (['privacidad', 'normas'] as $pagina) {
    Route::get("/{$pagina}", function () use ($pagina) {
        abort_unless(config('legal.responsable') && config('legal.correo'), 404);

        return view($pagina);
    })->name($pagina);
}

require __DIR__.'/auth.php';
