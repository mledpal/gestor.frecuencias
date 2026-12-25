<?php

namespace Tests\Feature;

use App\Models\Contacto;
use App\Models\Ctcss;
use App\Models\Dcs;
use App\Models\Frecuencia;
use App\Models\ModoTransmision;
use App\Models\Repetidor;
use App\Services\ExportarService;
use PHPUnit\Framework\Attributes\DataProvider;

class a11_ExportarTest extends FixtureTestCase
{
    private function crearContacto(string $nombre, string $mhz, array $cambios = []): Contacto
    {
        return Contacto::create(array_merge([
            'nombre' => $nombre,
            'comprobado' => false,
            'privado' => false,
            'favorito' => false,
            'fecha' => '2026-07-01',
            'hora' => '01:30',
            'frecuencia_id' => Frecuencia::create(['frecuencia' => $mhz])->id,
            'localizacion_id' => $this->localizacion->id,
            'user_id' => $this->usuario->id,
        ], $cambios));
    }

    /**
     * @return list<array<string, string>>
     */
    private function filasChirp(): array
    {
        $csv = $this->actingAs($this->usuario)->get('/exportar/chirp')->assertOk()->streamedContent();
        $lineas = array_map(fn ($l) => str_getcsv($l, escape: ''), explode("\n", trim($csv)));
        $cabecera = array_shift($lineas);

        return array_map(fn ($l) => array_combine($cabecera, $l), $lineas);
    }

    public function test_chirp_lleva_desplazamiento_tono_y_modo(): void
    {
        $this->crearContacto('A "Aznaitín", 2m', '145.750', [
            'repetidor_id' => Repetidor::create(['offset' => '0.600', 'direccion' => '-'])->id,
            'ctcss_id' => Ctcss::create(['codigo' => 82.5])->id,
            'modo_id' => ModoTransmision::create(['nombre' => 'FM', 'descripcion' => ''])->id,
            'observaciones' => "Una\nnota",
        ]);
        $this->crearContacto('B digital', '438.2125', [
            'dcs_id' => Dcs::create(['codigo' => 23])->id,
            'repetidor_id' => Repetidor::create(['offset' => '0', 'direccion' => '='])->id,
            'modo_id' => ModoTransmision::create(['nombre' => 'DMR', 'descripcion' => ''])->id,
        ]);
        $this->crearContacto('C torre', '118.100', ['dcs_id' => Dcs::create(['codigo' => 89])->id]);

        [$a, $b, $c] = $this->filasChirp();

        $this->assertSame('1', $a['Location']);
        $this->assertSame('A "Aznaitín", 2m', $a['Name']);
        $this->assertSame(['145.750000', '-', '0.600000'], [$a['Frequency'], $a['Duplex'], $a['Offset']]);
        $this->assertSame(['Tone', '82.5', 'FM'], [$a['Tone'], $a['rToneFreq'], $a['Mode']]);
        $this->assertSame('Linares - Jaén - Una nota', $a['Comment']);

        $this->assertSame(['438.212500', '', 'DTCS', '023', 'DMR'], [$b['Frequency'], $b['Duplex'], $b['Tone'], $b['DtcsCode'], $b['Mode']]);

        $this->assertSame(['5.00', '12.50'], [$a['TStep'], $b['TStep']]);

        // 89 no es un código octal; en la banda aérea se supone AM.
        $this->assertSame(['', 'AM'], [$c['Tone'], $c['Mode']]);
    }

    public function test_chirp_recupera_los_canales_de_6_25_khz(): void
    {
        $this->crearContacto('A', '446.0063');
        $this->crearContacto('B', '446.0188');
        $this->crearContacto('C', '145.501');

        $this->assertSame(
            [['446.006250', '6.25'], ['446.018750', '6.25'], ['145.501000', '5.00']],
            array_map(fn ($f) => [$f['Frequency'], $f['TStep']], $this->filasChirp()),
        );
    }

    public function test_solo_se_exportan_los_contactos_propios(): void
    {
        $this->crearContacto('EA7AAA ajeno', '145.500', ['user_id' => $this->admin->id]);

        $this->assertSame([], $this->filasChirp());
        $this->assertStringNotContainsString('EA7AAA', $this->get('/exportar/adif')->streamedContent());
    }

    public function test_adif_lleva_un_registro_por_escucha(): void
    {
        $this->usuario->update(['indicativo' => 'EA7XYZ', 'localizacion_id' => $this->localizacion->id]);
        $con = $this->crearContacto('Repetidor ED7ZAB Jaén', '145.750', [
            'modo_id' => ModoTransmision::create(['nombre' => 'USB', 'descripcion' => ''])->id,
        ]);
        $con->escuchas()->create(['oida_en' => '2026-12-05 08:15:30', 'notas' => "Señal <fuerte>\nñ 📻"]);
        $con->escuchas()->create(['oida_en' => '2026-12-06 09:00:00', 'gps' => '48.14666,11.60833']);
        $this->crearContacto('ea1abc/p', '7.100');
        $this->crearContacto('Bomberos', '146.000');

        $adif = $this->actingAs($this->usuario)->get('/exportar/adif')->assertOk()->streamedContent();

        $this->assertSame(1, preg_match('/^[\x0A\x20-\x7E]+$/', $adif));
        $this->assertSame(3, substr_count($adif, '<EOR>'));
        $this->assertStringNotContainsString('Bomberos', $adif);
        $this->assertStringContainsString('<CALL:6>ED7ZAB ', $adif);
        $this->assertStringContainsString('<FREQ:7>145.750 <BAND:2>2m <MODE:3>SSB <SUBMODE:3>USB <GRIDSQUARE:6>IM88ec ', $adif);
        $this->assertStringContainsString('<STATION_CALLSIGN:6>EA7XYZ <SWL:1>Y <QSO_DATE:8>20261205 <TIME_ON:6>081530 <MY_GRIDSQUARE:6>IM88ec ', $adif);
        $this->assertStringContainsString('<MY_GRIDSQUARE:6>JN58td ', $adif);
        // Sin escuchas: 01:30 de España en verano es el día anterior en UTC.
        $this->assertStringContainsString('<CALL:8>EA1ABC/P ', $adif);
        $this->assertStringContainsString('<QSO_DATE:8>20260630 <TIME_ON:6>233000 ', $adif);

        // La longitud declarada coincide con el dato en todos los campos.
        preg_match_all('/<\w+:(\d+)>/', $adif, $campos, PREG_OFFSET_CAPTURE);
        foreach ($campos[0] as $i => [$etiqueta, $posicion]) {
            $this->assertSame(' ', $adif[$posicion + strlen($etiqueta) + (int) $campos[1][$i][0]], $etiqueta);
        }

        $this->getJson('/ajax/exportar')->assertOk()
            ->assertExactJson(['contactos' => 3, 'con_indicativo' => 2, 'registros_adif' => 3]);
    }

    public function test_las_del_receptor_sdr_van_al_adif_solo_si_se_confirman(): void
    {
        $escucha = $this->crearContacto('EA7AAA', '145.750')->escuchas()
            ->create(['oida_en' => '2026-12-05 08:15:30', 'origen' => 'sdr']);
        $this->crearContacto('EA7BBB', '145.800')->escuchas()->createMany([
            ['oida_en' => '2026-12-05 09:00:00', 'origen' => 'sdr'],
            ['oida_en' => '2026-12-06 09:00:00'],
        ]);
        $adif = fn () => $this->actingAs($this->usuario)->get('/exportar/adif')->streamedContent();

        $this->assertSame(2, substr_count($adif(), '<EOR>'));
        $this->assertStringNotContainsString('20261205', $adif());
        $this->getJson('/ajax/exportar')->assertJsonPath('registros_adif', 2);

        $escucha->update(['origen' => 'manual']);
        $this->assertStringContainsString('<QSO_DATE:8>20261205 <TIME_ON:6>081530 ', $adif());
    }

    #[DataProvider('nombres')]
    public function test_reconoce_indicativos(string $nombre, ?string $indicativo): void
    {
        $this->assertSame($indicativo, app(ExportarService::class)->indicativo($nombre));
    }

    public static function nombres(): array
    {
        return [
            ['EA4URE', 'EA4URE'],
            ['Paco (ea7kbc) Linares', 'EA7KBC'],
            ['9A1AA croata', '9A1AA'],
            ['E73ABC', 'E73ABC'],
            ['ECB23NVN', 'ECB23NVN'],
            ['F/EA7KBC', null],
            ['Canal PMR446', null],
            ['Radio 3', null],
            ['Málaga 2m', null],
        ];
    }

    public function test_un_formato_desconocido_no_existe_y_hace_falta_sesion(): void
    {
        $this->get('/exportar/chirp')->assertRedirect('/login');
        $this->actingAs($this->usuario)->get('/exportar/pdf')->assertNotFound();
    }
}
