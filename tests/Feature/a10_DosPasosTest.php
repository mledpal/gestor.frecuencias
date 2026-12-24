<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\DosPasosService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use PragmaRX\Google2FA\Google2FA;

class a10_DosPasosTest extends FixtureTestCase
{
    /** Código TOTP del intervalo actual, o del siguiente con $adelanto = 1. */
    private function codigo(User $usuario, int $adelanto = 0): string
    {
        $totp = new Google2FA;

        return $totp->oathTotp($usuario->fresh()->dos_pasos_secreto, $totp->getTimestamp() + $adelanto);
    }

    /** @return array<int, string> códigos de recuperación */
    private function activar(User $usuario): array
    {
        $servicio = app(DosPasosService::class);
        $servicio->desactivar($usuario);
        $servicio->secretoPendiente($usuario);

        return $servicio->activar($usuario, $this->codigo($usuario));
    }

    private function entrar(User $usuario, bool $recordar = false)
    {
        return $this->post('/login', ['email' => $usuario->email, 'password' => 'password', 'remember' => $recordar]);
    }

    public function test_sin_dos_pasos_se_entra_solo_con_la_contrasena(): void
    {
        $this->entrar($this->usuario)->assertRedirect('/');
        $this->assertAuthenticatedAs($this->usuario);
        $this->assertNotNull($this->usuario->fresh()->ip);
    }

    public function test_recordarme_dura_siete_dias(): void
    {
        $respuesta = $this->entrar($this->usuario, true);
        $cookie = $respuesta->getCookie(Auth::guard('web')->getRecallerName());

        $this->assertEqualsWithDelta(now()->addDays(7)->timestamp, $cookie->getExpiresTime(), 60);
    }

    public function test_el_usuario_la_activa_desde_su_perfil(): void
    {
        $this->actingAs($this->usuario);
        $this->usuario->createToken('android');

        $this->get('/profile/dos-pasos')->assertOk()->assertInertia(fn (AssertableInertia $p) => $p
            ->component('Profile/DosPasos')
            ->where('activo', false)
            ->where('secreto', $this->usuario->fresh()->dos_pasos_secreto)
            ->has('qr'));

        $codigo = $this->codigo($this->usuario);

        $this->post('/profile/dos-pasos/activar', ['codigo' => $codigo, 'password' => 'mala'])
            ->assertSessionHasErrors('password');
        $this->post('/profile/dos-pasos/activar', ['codigo' => 'abc', 'password' => 'password'])
            ->assertSessionHasErrors('codigo');
        $this->assertFalse($this->usuario->fresh()->tieneDosPasos());

        $this->post('/profile/dos-pasos/activar', ['codigo' => $codigo, 'password' => 'password'])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('dos_pasos_codigos', fn ($codigos) => count($codigos) === 8);

        $this->assertTrue($this->usuario->fresh()->tieneDosPasos());
        $this->assertCount(0, $this->usuario->tokens()->get());

        $this->get('/profile/dos-pasos')->assertInertia(fn (AssertableInertia $p) => $p
            ->where('activo', true)->where('secreto', null)->has('codigos', 8));
        $this->get('/profile/dos-pasos')->assertInertia(fn (AssertableInertia $p) => $p->where('codigos', null));
    }

    public function test_el_secreto_se_guarda_cifrado_y_no_se_serializa(): void
    {
        $codigos = $this->activar($this->usuario);
        $fila = DB::table('users')->find($this->usuario->id);

        $this->assertStringNotContainsString($this->usuario->dos_pasos_secreto, $fila->dos_pasos_secreto);
        $this->assertNotContains($codigos[0], $this->usuario->dos_pasos_codigos);
        $this->assertStringNotContainsString('dos_pasos', $this->usuario->fresh()->toJson());
    }

    public function test_el_acceso_pide_el_codigo_y_conserva_recordarme(): void
    {
        $this->activar($this->usuario);

        $this->entrar($this->usuario, true)->assertRedirect('/login/codigo');
        $this->assertGuest();
        $this->get('/')->assertRedirect('/login');
        $this->get('/login/codigo')->assertOk();

        $this->post('/login/codigo', ['codigo' => 'nada'])->assertSessionHasErrors('codigo');
        $this->assertGuest();

        $this->post('/login/codigo', ['codigo' => $this->codigo($this->usuario, 1)])
            ->assertRedirect('/')
            ->assertCookie(Auth::guard('web')->getRecallerName());
        $this->assertAuthenticatedAs($this->usuario);
    }

    public function test_un_codigo_no_se_puede_reutilizar(): void
    {
        $this->activar($this->usuario);
        $codigo = $this->codigo($this->usuario, 1);

        $this->entrar($this->usuario);
        $this->post('/login/codigo', ['codigo' => $codigo])->assertRedirect('/');
        $this->post('/logout');

        $this->entrar($this->usuario);
        $this->post('/login/codigo', ['codigo' => $codigo])->assertSessionHasErrors('codigo');
        $this->assertGuest();
    }

    public function test_cada_codigo_de_recuperacion_sirve_una_vez(): void
    {
        $codigos = $this->activar($this->usuario);

        $this->entrar($this->usuario);
        $this->post('/login/codigo', ['codigo' => strtoupper($codigos[0])])->assertRedirect('/');
        $this->assertCount(7, $this->usuario->fresh()->dos_pasos_codigos);
        $this->post('/logout');

        $this->entrar($this->usuario);
        $this->post('/login/codigo', ['codigo' => $codigos[0]])->assertSessionHasErrors('codigo');
    }

    public function test_cinco_fallos_bloquean_aunque_despues_el_codigo_sea_bueno(): void
    {
        $codigos = $this->activar($this->usuario);
        $this->entrar($this->usuario);

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login/codigo', ['codigo' => 'malo'])->assertSessionHasErrors('codigo');
        }

        $this->post('/login/codigo', ['codigo' => $codigos[0]])->assertSessionHasErrors('codigo');
        $this->assertGuest();

        $this->travel(11)->minutes();
        $this->entrar($this->usuario);
        $this->post('/login/codigo', ['codigo' => $codigos[0]])->assertRedirect('/');
    }

    public function test_el_reto_caduca_y_no_se_abre_sin_contrasena(): void
    {
        $this->get('/login/codigo')->assertRedirect('/login');

        $codigos = $this->activar($this->usuario);
        $this->entrar($this->usuario);
        $this->travel(11)->minutes();

        $this->post('/login/codigo', ['codigo' => $codigos[0]])->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_el_administrador_no_usa_la_app_sin_activarla(): void
    {
        app(DosPasosService::class)->desactivar($this->admin);
        $this->actingAs($this->admin);

        $this->get('/')->assertRedirect('/profile/dos-pasos');
        $this->getJson('/admin/usuarios')->assertForbidden();
        $this->get('/profile/dos-pasos')->assertOk();

        $this->activar($this->admin);
        $this->actingAs($this->admin->fresh());

        $this->get('/')->assertOk();
        $this->getJson('/admin/usuarios')->assertOk()->assertJsonFragment(['dosPasos' => true]);
    }

    public function test_desactivar_y_regenerar_piden_la_contrasena(): void
    {
        $codigos = $this->activar($this->usuario);
        $this->actingAs($this->usuario);

        $this->post('/profile/dos-pasos/codigos')->assertSessionHasErrors('password');
        $this->post('/profile/dos-pasos/desactivar', ['password' => 'mala'])->assertSessionHasErrors('password');
        $this->assertTrue($this->usuario->fresh()->tieneDosPasos());

        $this->post('/profile/dos-pasos/codigos', ['password' => 'password'])
            ->assertSessionHas('dos_pasos_codigos', fn ($nuevos) => ! in_array($codigos[0], $nuevos));

        $this->post('/profile/dos-pasos/desactivar', ['password' => 'password'])->assertSessionHasNoErrors();
        $this->assertFalse($this->usuario->fresh()->tieneDosPasos());
        $this->assertNull($this->usuario->fresh()->dos_pasos_secreto);
    }

    public function test_un_administrador_se_la_quita_a_quien_pierde_el_movil(): void
    {
        $this->activar($this->usuario);
        $this->activar($this->admin);
        $ruta = "/user/{$this->usuario->id}/quitarDosPasos";

        $otro = User::factory()->create();
        $this->actingAs($otro)->postJson($ruta)->assertForbidden();
        $this->assertTrue($this->usuario->fresh()->tieneDosPasos());

        // Un administrador que no es root no puede quitársela al root.
        $adminSimple = User::factory()->create();
        $adminSimple->roles()->sync([2, 4]);
        $this->activar($adminSimple);
        $this->actingAs($adminSimple)->postJson("/user/{$this->admin->id}/quitarDosPasos")->assertForbidden();
        $this->postJson("/user/{$adminSimple->id}/quitarDosPasos")->assertStatus(422);

        $this->postJson($ruta)->assertOk();
        $this->assertFalse($this->usuario->fresh()->tieneDosPasos());
    }
}
