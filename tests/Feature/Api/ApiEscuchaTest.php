<?php

namespace Tests\Feature\Api;

use App\Models\Contacto;
use App\Models\Escucha;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\Feature\FixtureTestCase;

class ApiEscuchaTest extends FixtureTestCase
{
    private Contacto $contacto;

    protected function setUp(): void
    {
        parent::setUp();

        $this->contacto = $this->crearContacto();
        $this->travelTo('2026-12-25 10:00:00');
    }

    private function crearContacto(array $cambios = []): Contacto
    {
        return Contacto::create(array_merge([
            'nombre' => 'Repetidor',
            'comprobado' => false,
            'privado' => false,
            'favorito' => false,
            'fecha' => '2026-10-01',
            'frecuencia_id' => $this->frecuencia->id,
            'localizacion_id' => $this->localizacion->id,
            'user_id' => $this->usuario->id,
        ], $cambios));
    }

    private function url(?Contacto $contacto = null): string
    {
        return '/api/v1/contactos/'.($contacto ?? $this->contacto)->id.'/escuchas';
    }

    private function crearEscucha(array $cambios = []): Escucha
    {
        return $this->contacto->escuchas()->create(array_merge([
            'oida_en' => '2026-12-01 08:00:00',
            'calidad' => 4,
            'notas' => 'Nota secreta',
            'gps' => '38.1, -3.6',
        ], $cambios));
    }

    private function otroUsuario(): User
    {
        $otro = User::factory()->create();
        $otro->roles()->sync([4]);

        return $otro;
    }

    public function test_lo_acabo_de_oir_usa_la_hora_del_servidor(): void
    {
        Sanctum::actingAs($this->usuario);

        $this->postJson($this->url())
            ->assertCreated()
            ->assertJsonPath('oida_en', '2026-12-25T10:00:00.000000Z')
            ->assertJsonPath('calidad', null)
            ->assertJsonPath('origen', 'manual');

        // La ficha del contacto no cambia.
        $this->assertSame('2026-10-01', $this->contacto->fresh()->fecha);
    }

    public function test_la_hora_se_convierte_a_utc_al_crear_y_al_editar(): void
    {
        Sanctum::actingAs($this->usuario);

        $id = $this->postJson($this->url(), ['oida_en' => '2026-12-24T23:30:00+01:00'])->assertCreated()->json('id');
        $this->assertSame('2026-12-24 22:30:00', DB::table('escucha')->value('oida_en'));

        $this->putJson("/api/v1/escuchas/$id", ['oida_en' => '2026-12-24T00:30:00.123+02:00'])->assertOk();
        $this->assertSame('2026-12-23 22:30:00', DB::table('escucha')->value('oida_en'));
    }

    public function test_dos_toques_seguidos_cuentan_como_uno(): void
    {
        Sanctum::actingAs($this->usuario);

        $id = $this->postJson($this->url())->assertCreated()->json('id');

        $this->travel(9)->seconds();
        $this->postJson($this->url())->assertOk()->assertJsonPath('id', $id);

        // Con notas o en otro contacto no es un toque repetido.
        $this->postJson($this->url(), ['notas' => 'Otra estación'])->assertCreated();
        $this->postJson($this->url($this->crearContacto()))->assertCreated();

        $this->travel(10)->seconds();
        $this->postJson($this->url())->assertCreated();
        $this->assertSame(3, $this->contacto->escuchas()->count());
    }

    public function test_valida_los_datos(): void
    {
        Sanctum::actingAs($this->usuario);

        foreach ([
            ['oida_en' => '2026-12-25T10:06:00Z'],
            ['oida_en' => '2026-12-25 09:00:00'],
            ['oida_en' => '2026-13-45T09:00:00Z'],
            ['oida_en' => ['2026']],
            ['calidad' => 6],
            ['notas' => str_repeat('a', 2001)],
            ['gps' => 'Linares'],
        ] as $datos) {
            $this->postJson($this->url(), $datos)->assertStatus(422)->assertJsonValidationErrors(array_key_first($datos));
        }

        $escucha = $this->crearEscucha();
        $this->putJson("/api/v1/escuchas/$escucha->id", ['oida_en' => null])->assertStatus(422);
        $this->assertSame(1, Escucha::count());
    }

    public function test_las_del_receptor_se_marcan_y_se_pueden_confirmar(): void
    {
        Sanctum::actingAs($this->usuario);
        $datos = ['origen' => 'sdr', 'uuid' => '0197c0de-0000-7000-8000-000000000001', 'oida_en' => '2026-07-01T10:00:00Z'];

        $id = $this->postJson($this->url(), $datos)->assertCreated()->assertJsonPath('origen', 'sdr')->json('id');
        // Otra pestaña la envía también: es la misma.
        $this->postJson($this->url(), $datos)->assertOk()->assertJsonPath('id', $id);

        $this->putJson("/api/v1/escuchas/$id", ['calidad' => 3])->assertOk()->assertJsonPath('origen', 'sdr');
        $this->putJson("/api/v1/escuchas/$id", ['origen' => 'manual'])->assertOk()->assertJsonPath('origen', 'manual');
        $this->putJson("/api/v1/escuchas/$id", ['origen' => 'sdr'])->assertStatus(422);
        $this->postJson($this->url(), ['origen' => 'otro'])->assertStatus(422);
        $this->postJson($this->url(), ['oida_en' => '2026-07-01T11:00:00Z'])->assertCreated()->assertJsonPath('origen', 'manual');
    }

    public function test_una_del_receptor_no_se_toma_por_un_toque_repetido(): void
    {
        Sanctum::actingAs($this->usuario);

        $this->postJson($this->url(), ['origen' => 'sdr', 'oida_en' => now()->toIso8601String()])->assertCreated();
        $this->postJson($this->url())->assertCreated()->assertJsonPath('origen', 'manual');
    }

    public function test_editar_cambia_solo_lo_recibido(): void
    {
        Sanctum::actingAs($this->usuario);
        $escucha = $this->crearEscucha();

        $this->putJson("/api/v1/escuchas/$escucha->id", ['calidad' => 2, 'gps' => null])
            ->assertOk()
            ->assertJsonPath('calidad', 2)
            ->assertJsonPath('gps', null)
            ->assertJsonPath('notas', 'Nota secreta')
            ->assertJsonPath('oida_en', '2026-12-01T08:00:00.000000Z');
    }

    public function test_los_demas_solo_ven_fecha_y_calidad(): void
    {
        $this->crearEscucha();

        foreach ([$this->otroUsuario(), $this->admin] as $ajeno) {
            Sanctum::actingAs($ajeno);

            $escucha = $this->getJson($this->url())->assertOk()->json('data.0');
            $this->assertSame(['id', 'contacto_id', 'oida_en', 'calidad'], array_keys($escucha));
        }

        Sanctum::actingAs($this->usuario);
        $this->getJson($this->url())->assertOk()
            ->assertJsonPath('data.0.notas', 'Nota secreta')
            ->assertJsonPath('data.0.gps', '38.1, -3.6');
    }

    public function test_solo_el_dueno_modifica_y_un_contacto_privado_no_se_ve(): void
    {
        $escucha = $this->crearEscucha();

        foreach ([$this->otroUsuario(), $this->admin] as $ajeno) {
            Sanctum::actingAs($ajeno);

            $this->postJson($this->url())->assertForbidden();
            $this->putJson("/api/v1/escuchas/$escucha->id", ['calidad' => 1])->assertForbidden();
            $this->deleteJson("/api/v1/escuchas/$escucha->id")->assertForbidden();
        }

        $this->contacto->update(['privado' => true]);
        $this->getJson($this->url())->assertForbidden();

        Sanctum::actingAs($this->usuario);
        $this->deleteJson("/api/v1/escuchas/$escucha->id")->assertNoContent();
        $this->assertSame(0, Escucha::count());
    }

    public function test_sin_sesion_no_hay_acceso(): void
    {
        $this->getJson($this->url())->assertUnauthorized();
        $this->postJson($this->url())->assertUnauthorized();
    }

    public function test_el_historial_va_por_paginas_y_de_reciente_a_antigua(): void
    {
        foreach (range(1, 21) as $dia) {
            $this->crearEscucha(['oida_en' => sprintf('2026-11-%02d 08:00:00', $dia)]);
        }
        Sanctum::actingAs($this->usuario);

        $this->getJson($this->url())->assertOk()
            ->assertJsonCount(20, 'data')
            ->assertJsonPath('data.0.oida_en', '2026-11-21T08:00:00.000000Z')
            ->assertJsonPath('meta.total', 21)
            ->assertJsonPath('meta.last_page', 2);

        $this->getJson($this->url().'?page=2')->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.oida_en', '2026-11-01T08:00:00.000000Z');
    }

    public function test_los_contactos_llevan_el_resumen(): void
    {
        $this->crearEscucha();
        $this->crearEscucha(['oida_en' => '2026-12-05 08:00:00']);
        $this->crearContacto(['nombre' => 'Sin escuchas']);
        Sanctum::actingAs($this->usuario);

        $ultima = '2026-12-05T08:00:00.000000Z';

        foreach (['/api/v1/contactos', '/ajax/contacto/get'] as $url) {
            $this->actingAs($this->usuario)->getJson($url)->assertOk()
                ->assertJsonPath('0.total_escuchas', 2)
                ->assertJsonPath('0.ultima_escucha', $ultima)
                ->assertJsonPath('1.total_escuchas', 0)
                ->assertJsonPath('1.ultima_escucha', null);
        }

        $this->getJson("/api/v1/contactos/{$this->contacto->id}")->assertOk()->assertJsonPath('ultima_escucha', $ultima);
        $this->postJson('/api/v1/contactos/buscar', ['propio' => true])->assertOk()->assertJsonPath('0.total_escuchas', 2);
    }

    public function test_borrar_el_contacto_borra_sus_escuchas(): void
    {
        $this->crearEscucha();

        $this->contacto->delete();

        $this->assertSame(0, Escucha::count());
    }

    public function test_la_web_usa_las_mismas_reglas(): void
    {
        $url = "/ajax/contacto/{$this->contacto->id}/escuchas";

        $this->actingAs($this->otroUsuario())->postJson($url)->assertForbidden();

        $this->actingAs($this->usuario);
        $id = $this->postJson($url, ['calidad' => 3])->assertCreated()->json('id');
        $this->postJson("/ajax/escucha/$id", ['notas' => 'Desde la web'])->assertOk()->assertJsonPath('notas', 'Desde la web');
        $this->getJson($url)->assertOk()->assertJsonPath('meta.total', 1);
        $this->deleteJson("/ajax/escucha/$id")->assertNoContent();
    }

    public function test_un_reenvio_con_el_mismo_uuid_no_se_duplica(): void
    {
        Sanctum::actingAs($this->usuario);
        $datos = ['uuid' => '0f8fad5b-d9cb-469f-a165-70867728950e', 'oida_en' => '2026-12-24T10:00:00Z', 'notas' => 'En el monte'];

        $id = $this->postJson($this->url(), $datos)->assertCreated()->json('id');
        $this->postJson($this->url(), $datos)->assertOk()->assertJsonPath('id', $id);
        // El uuid solo identifica dentro del contacto.
        $this->postJson($this->url($this->crearContacto()), $datos)->assertCreated();

        $this->postJson($this->url(), ['uuid' => 'abc'])->assertStatus(422);
        $this->putJson("/api/v1/escuchas/$id", ['uuid' => $datos['uuid']])->assertStatus(422);
        $this->assertSame(1, $this->contacto->escuchas()->count());
    }

    public function test_la_actividad_se_agrupa_en_la_zona_pedida(): void
    {
        // Miércoles 1 de julio a las 23:30 UTC: en Madrid ya es jueves a la 1.
        $this->crearEscucha(['oida_en' => '2026-07-01 23:30:00']);
        $this->crearEscucha(['oida_en' => '2026-12-25 09:10:00']);
        $ajeno = $this->crearContacto(['user_id' => $this->admin->id, 'privado' => true]);
        $ajeno->escuchas()->create(['oida_en' => '2026-12-25 09:10:00']);
        Sanctum::actingAs($this->usuario);

        $url = "/api/v1/contactos/{$this->contacto->id}/actividad";
        $this->getJson("$url?zona=Europe/Madrid")->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('celdas.3.1', 1)
            ->assertJsonPath('celdas.4.10', 1);
        $this->getJson($url)->assertOk()->assertJsonPath('celdas.2.23', 1)->assertJsonPath('celdas.4.9', 1);
        $this->getJson("$url?zona=Marte")->assertStatus(422);
        $this->getJson("/api/v1/contactos/{$ajeno->id}/actividad")->assertForbidden();

        // En el total del usuario no entran las escuchas de otros.
        $this->actingAs($this->usuario)->getJson('/ajax/actividad?zona=Europe/Madrid')->assertOk()->assertJsonPath('total', 2);
    }
}
