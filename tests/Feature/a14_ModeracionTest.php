<?php

namespace Tests\Feature;

use App\Models\Comentario;
use App\Models\Contacto;
use App\Models\Denuncia;
use App\Models\Mensaje;
use App\Models\TipoContacto;
use App\Models\User;
use App\Services\MensajeService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

/**
 * Bloqueos, denuncias y borrado completo de la cuenta, en la web y en la API.
 */
class a14_ModeracionTest extends FixtureTestCase
{
    private User $otro;

    protected function setUp(): void
    {
        parent::setUp();

        $this->otro = User::factory()->create(['username' => 'Molesto']);
        $this->otro->roles()->sync([4]);
    }

    private function comentario(User $autor): Comentario
    {
        return Comentario::create([
            'user_id' => $autor->id,
            'frecuencia_id' => $this->frecuencia->id,
            'localizacion_id' => $this->localizacion->id,
            'comentario' => 'Texto ofensivo',
        ]);
    }

    private function contacto(User $dueno, bool $privado = false): Contacto
    {
        return Contacto::create([
            'user_id' => $dueno->id,
            'nombre' => 'Repetidor',
            'frecuencia_id' => $this->frecuencia->id,
            'localizacion_id' => $this->localizacion->id,
            'tipo_id' => TipoContacto::firstOrCreate(['nombre' => 'Otros'], ['color' => 'red-500'])->id,
            'fecha' => '2026-12-26',
            'hora' => '10:00',
            'calidad' => 3,
            'comprobado' => false,
            'favorito' => false,
            'privado' => $privado,
        ]);
    }

    public function test_el_bloqueo_oculta_lo_del_otro_en_ambos_sentidos(): void
    {
        $this->comentario($this->otro);
        $this->comentario($this->usuario);
        $contacto = $this->contacto($this->otro);
        $propio = $this->contacto($this->usuario);
        app(MensajeService::class)->enviar($this->otro->id, $this->usuario->id, 'Hola');
        $comentarios = "/comentario/{$this->frecuencia->id}/{$this->localizacion->id}";

        $this->actingAs($this->usuario)->get($comentarios)->assertJsonCount(2);
        $this->getJson("/ajax/contacto/{$contacto->id}")->assertOk();

        $this->postJson("/ajax/usuario/{$this->otro->id}/bloqueo")->assertNoContent();
        $this->postJson("/ajax/usuario/{$this->otro->id}/bloqueo")->assertNoContent();

        $this->getJson('/ajax/bloqueados')->assertJsonCount(1)->assertJsonPath('0.username', 'Molesto');
        $this->get($comentarios)->assertJsonCount(1)->assertJsonPath('0.user_id', $this->usuario->id);
        $this->getJson('/mensajes/recuperar')->assertJsonCount(0);
        $this->postJson('/user/busqueda', ['usuario' => 'Molesto'])->assertOk()->assertJsonCount(0);
        $this->getJson("/ajax/contacto/{$contacto->id}")->assertForbidden();

        // Lo mismo en la API, desde el lado del bloqueado.
        Sanctum::actingAs($this->otro);
        $this->getJson("/api/v1/comentarios?frecuencia_id={$this->frecuencia->id}&localizacion_id={$this->localizacion->id}")
            ->assertJsonCount(1)->assertJsonPath('0.user.id', $this->otro->id);
        $this->getJson('/api/v1/conversaciones')->assertJsonCount(0);
        $this->getJson("/api/v1/contactos/{$propio->id}")->assertForbidden();
        $this->postJson('/api/v1/contactos/buscar', ['propio' => false])->assertOk()->assertJsonCount(0);
        $this->postJson('/api/v1/usuarios/buscar', ['usuario' => $this->usuario->username])->assertOk()->assertJsonCount(0);
    }

    public function test_con_bloqueo_no_se_pueden_enviar_mensajes_hasta_desbloquear(): void
    {
        Sanctum::actingAs($this->usuario);
        $this->postJson("/api/v1/usuarios/{$this->otro->id}/bloqueo")->assertNoContent();
        $this->postJson('/api/v1/mensajes', ['destinatario_id' => $this->otro->id, 'mensaje' => 'Hola'])
            ->assertUnprocessable()->assertJsonValidationErrors('mensaje');

        Sanctum::actingAs($this->otro);
        $this->postJson('/api/v1/mensajes', ['destinatario_id' => $this->usuario->id, 'mensaje' => 'Hola'])->assertUnprocessable();
        // Quien fue bloqueado no puede quitar el bloqueo del otro.
        $this->deleteJson("/api/v1/usuarios/{$this->usuario->id}/bloqueo")->assertNoContent();
        $this->postJson('/api/v1/mensajes', ['destinatario_id' => $this->usuario->id, 'mensaje' => 'Hola'])->assertUnprocessable();
        $this->assertSame(0, Mensaje::count());

        Sanctum::actingAs($this->usuario);
        $this->deleteJson("/api/v1/usuarios/{$this->otro->id}/bloqueo")->assertNoContent();
        $this->postJson('/api/v1/mensajes', ['destinatario_id' => $this->otro->id, 'mensaje' => 'Hola'])->assertCreated();
    }

    public function test_nadie_puede_bloquearse_a_si_mismo_ni_esconderse_de_un_admin(): void
    {
        $this->actingAs($this->otro)->postJson("/ajax/usuario/{$this->otro->id}/bloqueo")->assertUnprocessable();
        $this->postJson("/ajax/usuario/{$this->admin->id}/bloqueo")->assertNoContent();
        $this->comentario($this->otro);

        $this->actingAs($this->admin)
            ->get("/comentario/{$this->frecuencia->id}/{$this->localizacion->id}")
            ->assertJsonCount(1);
    }

    public function test_denunciar_guarda_una_copia_y_no_se_duplica(): void
    {
        $comentario = $this->comentario($this->otro);
        $datos = ['tipo' => 'comentario', 'elemento_id' => $comentario->id, 'motivo' => 'acoso', 'detalle' => 'Me insulta'];

        Sanctum::actingAs($this->usuario);
        $this->postJson('/api/v1/denuncias', $datos)->assertCreated();
        $this->postJson('/api/v1/denuncias', $datos)->assertCreated();
        $this->postJson('/api/v1/denuncias', ['motivo' => 'x'] + $datos)->assertJsonValidationErrors('motivo');
        $this->postJson('/api/v1/denuncias', ['tipo' => 'x'] + $datos)->assertJsonValidationErrors('tipo');

        $comentario->delete();

        $this->actingAs($this->admin)->getJson('/admin/denuncias')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.extracto', 'Texto ofensivo')
            ->assertJsonPath('0.motivo', 'acoso')
            ->assertJsonPath('0.denunciado.username', 'Molesto')
            ->assertJsonPath('0.denunciante.id', $this->usuario->id);
    }

    public function test_solo_se_denuncia_lo_ajeno_y_lo_que_se_puede_ver(): void
    {
        $mensaje = app(MensajeService::class)->enviar($this->otro->id, $this->admin->id, 'Privado');
        $privado = $this->contacto($this->otro, privado: true);
        $propio = $this->comentario($this->usuario);

        $denunciar = fn (string $tipo, int $id) => $this->actingAs($this->usuario)
            ->postJson('/ajax/denuncia', ['tipo' => $tipo, 'elemento_id' => $id, 'motivo' => 'spam']);

        $denunciar('mensaje', $mensaje->id)->assertNotFound();
        $denunciar('contacto', $privado->id)->assertNotFound();
        $denunciar('comentario', $propio->id)->assertUnprocessable();
        $denunciar('usuario', $this->usuario->id)->assertUnprocessable();
        $this->assertSame(0, Denuncia::count());

        $denunciar('usuario', $this->otro->id)->assertCreated();
        $this->assertSame(1, Denuncia::count());
    }

    public function test_solo_un_admin_revisa_y_puede_eliminar_el_contenido(): void
    {
        $comentario = $this->comentario($this->otro);

        foreach ([$this->usuario, User::factory()->create()] as $denunciante) {
            $this->actingAs($denunciante)->postJson('/ajax/denuncia', [
                'tipo' => 'comentario', 'elemento_id' => $comentario->id, 'motivo' => 'odio',
            ])->assertCreated();
        }
        $denuncia = Denuncia::first();

        $this->actingAs($this->usuario)->getJson('/admin/denuncias')->assertForbidden();
        $this->postJson("/admin/denuncias/{$denuncia->id}", ['eliminar' => true])->assertForbidden();
        Sanctum::actingAs($this->usuario);
        $this->getJson('/api/v1/admin/denuncias')->assertForbidden();

        Sanctum::actingAs($this->admin);
        $this->getJson('/api/v1/admin/denuncias')->assertJsonCount(2);
        $this->postJson("/api/v1/admin/denuncias/{$denuncia->id}", ['eliminar' => true])->assertNoContent();

        $this->assertNull($comentario->fresh());
        $this->getJson('/api/v1/admin/denuncias')->assertJsonCount(0);
        $this->assertSame('eliminada', $denuncia->fresh()->resolucion);
        $this->assertSame($this->admin->id, $denuncia->fresh()->resuelta_por);
    }

    public function test_descartar_una_denuncia_conserva_el_contenido(): void
    {
        $contacto = $this->contacto($this->otro);
        $this->actingAs($this->usuario)->postJson('/ajax/denuncia', [
            'tipo' => 'contacto', 'elemento_id' => $contacto->id, 'motivo' => 'privacidad',
        ])->assertCreated();

        $this->actingAs($this->admin)
            ->postJson('/admin/denuncias/'.Denuncia::first()->id, ['eliminar' => false])
            ->assertNoContent();

        $this->assertNotNull($contacto->fresh());
        $this->assertSame('descartada', Denuncia::first()->resolucion);
    }

    public function test_borrar_la_cuenta_elimina_la_foto_y_los_accesos_por_cualquier_via(): void
    {
        Storage::fake('images');

        $preparar = function () {
            $user = User::factory()->create(['password' => 'secreto-123']);
            $foto = User::setArchivo(UploadedFile::fake()->create('yo.jpg', 10), 'user/'.$user->username);
            $user->update(['photo' => $foto]);
            $user->createToken('movil');
            Storage::disk('images')->assertExists($foto);

            return [$user->fresh(), $foto];
        };
        $comprobar = function (User $user, string $foto) {
            $this->assertNull(User::find($user->id));
            Storage::disk('images')->assertMissing($foto);
            $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $user->id]);
        };

        [$user, $foto] = $preparar();
        $this->actingAs($user)->delete('/profile', ['password' => 'secreto-123'])->assertRedirect('/');
        $comprobar($user, $foto);

        [$user, $foto] = $preparar();
        $this->actingAs($this->admin)->deleteJson("/user/{$user->id}/delete")->assertOk();
        $comprobar($user, $foto);

        [$user, $foto] = $preparar();
        Sanctum::actingAs($user);
        $this->deleteJson('/api/v1/perfil', ['password' => 'secreto-123'])->assertNoContent();
        $comprobar($user, $foto);

        [$user, $foto] = $preparar();
        Sanctum::actingAs($this->admin);
        $this->deleteJson("/api/v1/admin/usuarios/{$user->id}")->assertNoContent();
        $comprobar($user, $foto);
    }
}
