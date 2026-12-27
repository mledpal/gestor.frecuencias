<?php

namespace Tests\Feature;

use App\Mail\AvisoInactividad;
use App\Models\User;
use App\Services\ModeracionService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;

class a15_AdminUsuariosTest extends FixtureTestCase
{
    private function envejecerConexion(User $usuario): void
    {
        DB::table('users')->where('id', $usuario->id)
            ->update(['ultima_conexion' => DB::raw('CURRENT_TIMESTAMP - INTERVAL 40 DAY')]);
    }

    private function segundosDesdeConexion(User $usuario): int
    {
        return (int) DB::table('users')->where('id', $usuario->id)
            ->selectRaw('TIMESTAMPDIFF(SECOND, ultima_conexion, CURRENT_TIMESTAMP) as s')->value('s');
    }

    public function test_usar_la_web_actualiza_la_ultima_conexion(): void
    {
        $this->envejecerConexion($this->usuario);

        $this->actingAs($this->usuario)->get('/')->assertOk();

        $this->assertLessThan(60, $this->segundosDesdeConexion($this->usuario));
    }

    public function test_usar_la_app_la_actualiza_como_mucho_cada_cinco_minutos(): void
    {
        $token = $this->usuario->createToken('movil')->plainTextToken;
        $this->envejecerConexion($this->usuario);

        $this->withToken($token)->getJson('/api/v1/me')->assertOk();
        $this->assertLessThan(60, $this->segundosDesdeConexion($this->usuario));

        $this->envejecerConexion($this->usuario);
        $this->withToken($token)->getJson('/api/v1/me')->assertOk();
        $this->assertGreaterThan(3600, $this->segundosDesdeConexion($this->usuario));

        $this->travel(6)->minutes();
        $this->withToken($token)->getJson('/api/v1/me')->assertOk();
        $this->assertLessThan(60, $this->segundosDesdeConexion($this->usuario));
    }

    public function test_el_listado_trae_lo_necesario_para_filtrar_y_ordenar(): void
    {
        $this->envejecerConexion($this->usuario);
        $denunciante = User::factory()->create();
        app(ModeracionService::class)->denunciar($denunciante, 'usuario', $this->usuario->id, 'spam', null);

        $web = $this->actingAs($this->admin)->getJson('/admin/usuarios')->assertOk()->json();
        Sanctum::actingAs($this->admin);
        $app = $this->getJson('/api/v1/admin/usuarios')->assertOk()->json();

        foreach ([$web, $app] as $listado) {
            $fila = collect($listado)->firstWhere('id', $this->usuario->id);

            $this->assertSame(0, $fila['contactos_count']);
            $this->assertSame(1, $fila['denuncias_pendientes_count']);
            $this->assertNotNull($fila['created_at']);
            $this->assertEqualsWithDelta(
                now()->subDays(40)->timestamp,
                Carbon::parse($fila['conectado_en'])->timestamp,
                2 * 3600, // El cambio de hora puede caer entre medias.
            );
        }

        $this->assertFalse(collect($app)->firstWhere('id', $this->usuario->id)['dos_pasos']);
        $this->assertTrue(collect($app)->firstWhere('id', $this->admin->id)['dos_pasos']);
    }

    private function envejecer100Dias(User $usuario): void
    {
        DB::table('users')->where('id', $usuario->id)
            ->update(['ultima_conexion' => DB::raw('CURRENT_TIMESTAMP - INTERVAL 100 DAY')]);
    }

    public function test_avisa_una_sola_vez_y_solo_a_los_inactivos(): void
    {
        $reciente = User::factory()->create();
        $otroAdmin = User::factory()->create();
        $otroAdmin->roles()->sync([2, 4]);
        $this->envejecer100Dias($this->usuario);
        $this->envejecer100Dias($otroAdmin);
        Mail::fake();

        $ids = ['ids' => [$this->usuario->id, $reciente->id, $otroAdmin->id]];
        $this->actingAs($this->admin);
        $this->postJson('/admin/usuarios/avisar', $ids)->assertOk()->assertExactJson(['enviados' => 1, 'fallidos' => 0]);
        $this->postJson('/admin/usuarios/avisar', $ids)->assertOk()->assertExactJson(['enviados' => 0, 'fallidos' => 0]);

        Mail::assertSentCount(1);
        Mail::assertSent(AvisoInactividad::class, function (AvisoInactividad $correo) {
            $correo->assertSeeInHtml($this->usuario->username);
            $correo->assertSeeInHtml(now()->addDays(30)->format('d/m/Y'));

            return $correo->hasTo($this->usuario->email);
        });
        $this->assertNotNull(
            collect($this->getJson('/admin/usuarios')->json())->firstWhere('id', $this->usuario->id)['aviso_inactividad_en']
        );
    }

    public function test_si_el_correo_falla_no_queda_como_avisado(): void
    {
        $this->envejecer100Dias($this->usuario);
        Mail::shouldReceive('to->send')->andThrow(new \Exception('SMTP caído'));

        $this->actingAs($this->admin)
            ->postJson('/admin/usuarios/avisar', ['ids' => [$this->usuario->id]])
            ->assertOk()->assertExactJson(['enviados' => 0, 'fallidos' => 1]);

        $this->assertNull($this->usuario->fresh()->aviso_inactividad_en);
    }

    public function test_volver_a_usar_la_cuenta_retira_el_aviso(): void
    {
        $this->usuario->forceFill(['aviso_inactividad_en' => now()])->save();

        $this->actingAs($this->usuario)->get('/')->assertOk();

        $this->assertNull($this->usuario->fresh()->aviso_inactividad_en);
    }

    public function test_un_usuario_normal_no_puede_avisar(): void
    {
        $this->actingAs($this->usuario)
            ->postJson('/admin/usuarios/avisar', ['ids' => [$this->admin->id]])->assertForbidden();
    }
}
