<?php

namespace Tests\Feature;

class a08_PerfilTest extends FixtureTestCase
{
    public function test_el_usuario_cambia_su_nombre_y_apellidos(): void
    {
        $this->actingAs($this->usuario)
            ->patch('/profile', [
                'nombre' => 'Lucía',
                'apellidos' => 'Pérez Gil',
                'email' => $this->usuario->email,
                'indicativo' => 'EA4XYZ',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $this->assertDatabaseHas('users', [
            'id' => $this->usuario->id,
            'nombre' => 'Lucía',
            'apellidos' => 'Pérez Gil',
        ]);
    }

    public function test_el_nombre_no_puede_quedar_vacio(): void
    {
        $this->actingAs($this->usuario)
            ->patch('/profile', ['nombre' => '', 'email' => $this->usuario->email])
            ->assertSessionHasErrors('nombre');
    }
}
