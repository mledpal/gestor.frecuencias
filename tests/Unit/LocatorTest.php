<?php

namespace Tests\Unit;

use App\Support\Locator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class LocatorTest extends TestCase
{
    #[DataProvider('coordenadas')]
    public function test_calcula_el_locator(?string $gps, ?string $locator): void
    {
        $this->assertSame($locator, Locator::deGps($gps));
    }

    /** Los mismos casos están en los tests de locator.js y de la app. */
    public static function coordenadas(): array
    {
        return [
            'Linares' => ['38.0902883, -3.6244309', 'IM88ec'],
            'Múnich' => ['48.14666,11.60833', 'JN58td'],
            'Montevideo' => ['-34.91,-56.21166', 'GF15vc'],
            'esquina superior' => ['90,180', 'RR99xx'],
            'esquina inferior' => ['-90,-180', 'AA00aa'],
            'fuera de rango' => ['91,0', null],
            'texto' => ['Linares', null],
            'vacío' => [null, null],
        ];
    }
}
