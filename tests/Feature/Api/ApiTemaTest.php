<?php

namespace Tests\Feature\Api;

use Laravel\Sanctum\Sanctum;
use Tests\Feature\FixtureTestCase;

class ApiTemaTest extends FixtureTestCase
{
    public function test_el_perfil_incluye_el_tema_del_usuario(): void
    {
        $this->usuario->forceFill(['tema' => 'aluminio'])->save();
        Sanctum::actingAs($this->usuario);

        $this->getJson('/api/v1/me')->assertOk()->assertJsonPath('tema', 'aluminio');
    }

    public function test_guarda_el_tema_y_lo_comparte_con_la_web(): void
    {
        Sanctum::actingAs($this->usuario);

        $this->putJson('/api/v1/perfil/tema', ['tema' => 'acero'])
            ->assertOk()
            ->assertJsonPath('tema', 'acero');

        $this->assertSame('acero', $this->usuario->fresh()->tema);
        $this->assertSame('grafito', $this->admin->fresh()->tema);
    }

    /** Producción bloquea PUT: la app envía POST con el método en una cabecera. */
    public function test_acepta_post_con_el_metodo_en_la_cabecera(): void
    {
        Sanctum::actingAs($this->usuario);

        $this->postJson('/api/v1/perfil/tema', ['tema' => 'acero'], ['X-HTTP-Method-Override' => 'PUT'])
            ->assertOk()
            ->assertJsonPath('tema', 'acero');
    }

    public function test_rechaza_un_tema_desconocido(): void
    {
        Sanctum::actingAs($this->usuario);

        $this->putJson('/api/v1/perfil/tema', ['tema' => 'fucsia'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('tema');
    }

    public function test_al_registrarse_se_recibe_el_tema_por_defecto(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'username' => 'nuevo_usuario',
            'nombre' => 'Nuevo',
            'apellidos' => 'Usuario',
            'email' => 'nuevo@example.com',
            'password' => 'Secreta123!',
            'password_confirmation' => 'Secreta123!',
        ])->assertCreated()->assertJsonPath('user.tema', 'grafito');
    }
}
