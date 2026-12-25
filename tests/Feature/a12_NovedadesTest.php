<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia;
use Laravel\Sanctum\Sanctum;

class a12_NovedadesTest extends FixtureTestCase
{
    private function pendientes(): bool
    {
        $pendientes = null;
        $this->get('/')->assertOk()->assertInertia(function (AssertableInertia $pagina) use (&$pendientes) {
            $pendientes = $pagina->toArray()['props']['novedades']['pendientes'];
        });

        return $pendientes;
    }

    public function test_el_cartel_sale_hasta_que_se_cierra_y_vuelve_con_otra_version(): void
    {
        $this->actingAs($this->usuario);
        $this->assertTrue($this->pendientes());

        $this->postJson('/novedades/vistas')->assertNoContent();
        $this->assertFalse($this->pendientes());

        config(['novedades.version' => 'otra']);
        $this->assertTrue($this->pendientes());
        $this->assertNull($this->admin->fresh()->novedades_vistas);
    }

    public function test_cada_plataforma_recibe_sus_puntos(): void
    {
        Sanctum::actingAs($this->usuario);

        $titulos = collect($this->getJson('/api/v1/novedades')->assertOk()->json('puntos'))->pluck('titulo');

        $this->assertContains('Sin cobertura también', $titulos);
        $this->assertContains('Historial de escuchas', $titulos);
        $this->assertNotContains('Exportar a CHIRP y ADIF', $titulos);
    }

    public function test_la_version_cabe_en_la_columna(): void
    {
        $this->assertLessThanOrEqual(20, strlen(config('novedades.version')));
    }
}
