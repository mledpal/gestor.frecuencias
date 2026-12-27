<?php

namespace Tests\Feature;

use Tests\TestCase;

class a13_PrivacidadTest extends TestCase
{
    public function test_la_politica_es_publica_y_muestra_al_responsable(): void
    {
        config(['legal.responsable' => 'Responsable de prueba', 'legal.correo' => 'privacidad@example.com']);

        $this->get('/privacidad')
            ->assertOk()
            ->assertSee('Responsable de prueba')
            ->assertSee('mailto:privacidad@example.com', false);
        $this->get('/normas')->assertOk()->assertSee('Responsable de prueba')->assertSee('/privacidad', false);
    }

    public function test_no_se_publica_si_falta_algun_dato_del_responsable(): void
    {
        config(['legal.responsable' => 'Responsable de prueba', 'legal.correo' => null]);

        $this->get('/privacidad')->assertNotFound();
        $this->get('/normas')->assertNotFound();
    }
}
