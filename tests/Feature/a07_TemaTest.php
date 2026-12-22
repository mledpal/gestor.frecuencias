<?php

namespace Tests\Feature;

use App\Enums\Tema;

class a07_TemaTest extends FixtureTestCase
{
    public function test_el_usuario_guarda_su_tema_y_queda_en_la_cookie(): void
    {
        $this->actingAs($this->usuario)
            ->patch('/profile/tema', ['tema' => 'acero'])
            ->assertRedirect('/profile')
            ->assertCookie(Tema::COOKIE, 'acero');

        $this->assertSame('acero', $this->usuario->fresh()->tema);
        $this->assertSame('grafito', $this->admin->fresh()->tema);

        $this->get('/profile')->assertSee('data-tema="acero"', false);
    }

    /** Producción bloquea PATCH: el frontend envía POST con el método en una cabecera. */
    public function test_se_guarda_enviando_post_con_el_metodo_en_la_cabecera(): void
    {
        $this->actingAs($this->usuario)
            ->post('/profile/tema', ['tema' => 'acero'], ['X-HTTP-Method-Override' => 'PATCH'])
            ->assertRedirect('/profile');

        $this->assertSame('acero', $this->usuario->fresh()->tema);
    }

    public function test_se_rechaza_un_tema_desconocido(): void
    {
        $this->actingAs($this->usuario)
            ->patch('/profile/tema', ['tema' => 'fucsia'])
            ->assertSessionHasErrors('tema');

        $this->assertSame('grafito', $this->usuario->fresh()->tema);
    }

    public function test_sin_sesion_no_se_puede_guardar(): void
    {
        $this->patch('/profile/tema', ['tema' => 'acero'])->assertRedirect('/login');
    }

    public function test_el_acceso_usa_la_cookie_y_por_defecto_grafito(): void
    {
        $this->get('/login')->assertSee('data-tema="grafito"', false);
        $this->withCookie(Tema::COOKIE, 'aluminio')->get('/login')->assertSee('data-tema="aluminio"', false);
        $this->withCookie(Tema::COOKIE, 'fucsia')->get('/login')->assertSee('data-tema="grafito"', false);
    }

    public function test_al_entrar_se_recuerda_el_tema_del_usuario(): void
    {
        $this->usuario->forceFill(['tema' => 'aluminio', 'password' => 'password'])->save();

        $this->post('/login', ['email' => $this->usuario->email, 'password' => 'password'])
            ->assertRedirect('/')
            ->assertCookie(Tema::COOKIE, 'aluminio');
    }
}
