<?php

namespace Tests\Feature\Api;

use App\Models\User;
use App\Services\DosPasosService;
use Laravel\Sanctum\Sanctum;
use PragmaRX\Google2FA\Google2FA;
use Tests\Feature\FixtureTestCase;

class ApiDosPasosTest extends FixtureTestCase
{
    private function activar(User $usuario): array
    {
        $servicio = app(DosPasosService::class);

        return $servicio->activar($usuario, (new Google2FA)->getCurrentOtp($servicio->secretoPendiente($usuario)));
    }

    private function entrar(User $usuario, array $extra = [])
    {
        return $this->postJson('/api/v1/auth/login', ['email' => $usuario->email, 'password' => 'password', ...$extra]);
    }

    public function test_el_login_exige_el_codigo(): void
    {
        $codigos = $this->activar($this->usuario);

        $this->entrar($this->usuario)->assertStatus(409)->assertJsonMissingPath('token');
        $this->entrar($this->usuario, ['codigo' => 'malo'])->assertStatus(422)->assertJsonValidationErrors('codigo');
        $this->assertCount(0, $this->usuario->tokens()->get());

        $this->entrar($this->usuario, ['codigo' => $codigos[0]])->assertOk()->assertJsonStructure(['token']);
    }

    public function test_con_la_contrasena_mal_no_se_revela_que_hay_dos_pasos(): void
    {
        $this->activar($this->usuario);

        $this->entrar($this->usuario, ['password' => 'mala'])->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_el_administrador_sin_dos_pasos_no_puede_usar_la_api(): void
    {
        app(DosPasosService::class)->desactivar($this->admin);

        $this->entrar($this->admin)->assertStatus(422)->assertJsonMissingPath('token');

        // Tampoco con un token anterior a la medida.
        Sanctum::actingAs($this->admin);
        $this->getJson('/api/v1/contactos')->assertForbidden();
        $this->getJson('/api/v1/admin/usuarios')->assertForbidden();
        $this->getJson('/api/v1/me')->assertOk();
    }
}
