<?php

namespace Tests\Feature;

use App\Models\Frecuencia;
use PHPUnit\Framework\Attributes\DataProvider;

class a09_PrecisionFrecuenciaTest extends FixtureTestCase
{
    #[DataProvider('frecuencias')]
    public function test_la_frecuencia_conserva_sus_decimales(string $guardada, string $leida): void
    {
        $id = Frecuencia::create(['frecuencia' => $guardada])->id;

        $this->assertSame($leida, Frecuencia::find($id)->frecuencia);
        $this->assertSame($id, Frecuencia::where('frecuencia', $guardada)->value('id'));
    }

    public static function frecuencias(): array
    {
        return [
            'cuatro decimales' => ['145.7125', '145.7125'],
            'tres decimales' => ['433.500', '433.500'],
            'sin decimales' => ['98', '98.000'],
            'más de 1000 MHz, sin separador de millares' => ['1240.0125', '1240.0125'],
        ];
    }
}
