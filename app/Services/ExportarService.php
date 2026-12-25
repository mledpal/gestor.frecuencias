<?php

namespace App\Services;

use App\Models\Contacto;
use App\Models\Escucha;
use App\Models\User;
use App\Support\Locator;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Exporta los contactos propios a CHIRP (memorias para la emisora) y a ADIF
 * (libros de guardia).
 */
class ExportarService
{
    private const COLUMNAS_CHIRP = [
        'Location', 'Name', 'Frequency', 'Duplex', 'Offset', 'Tone', 'rToneFreq', 'cToneFreq',
        'DtcsCode', 'DtcsPolarity', 'Mode', 'TStep', 'Skip', 'Comment',
    ];

    /** Los modos digitales de sonido se reciben en banda lateral. */
    private const MODOS_CHIRP = [
        'AM' => 'AM', 'FM' => 'FM', 'WFM' => 'WFM', 'LSB' => 'LSB', 'USB' => 'USB', 'CW' => 'CW',
        'FSK' => 'FSK', 'RTTY' => 'RTTY', 'PSK' => 'USB', 'PSK31' => 'USB', 'JT65' => 'USB', 'FT8' => 'USB',
        'Packet Radio' => 'FM', 'APRS' => 'FM', 'D-STAR' => 'DV', 'DMR' => 'DMR', 'P25' => 'P25', 'C4FM' => 'DN',
    ];

    /** [MODE, SUBMODE] de ADIF. Los que faltan no tienen equivalente. */
    private const MODOS_ADIF = [
        'AM' => ['AM', null], 'FM' => ['FM', null], 'WFM' => ['FM', null],
        'LSB' => ['SSB', 'LSB'], 'USB' => ['SSB', 'USB'], 'CW' => ['CW', null], 'RTTY' => ['RTTY', null],
        'PSK' => ['PSK', null], 'PSK31' => ['PSK', 'PSK31'], 'JT65' => ['JT65', null], 'FT8' => ['FT8', null],
        'Packet Radio' => ['PKT', null], 'APRS' => ['PKT', null], 'SSTV' => ['SSTV', null],
        'D-STAR' => ['DIGITALVOICE', 'DSTAR'], 'DMR' => ['DIGITALVOICE', 'DMR'], 'C4FM' => ['DIGITALVOICE', 'C4FM'],
    ];

    /** Bandas de ADIF en MHz. */
    private const BANDAS_ADIF = [
        '160m' => [1.8, 2.0], '80m' => [3.5, 4.0], '60m' => [5.06, 5.45], '40m' => [7.0, 7.3], '30m' => [10.1, 10.15],
        '20m' => [14.0, 14.35], '17m' => [18.068, 18.168], '15m' => [21.0, 21.45], '12m' => [24.89, 24.99],
        '10m' => [28.0, 29.7], '6m' => [50, 54], '4m' => [70, 71], '2m' => [144, 148], '1.25m' => [222, 225],
        '70cm' => [420, 450], '33cm' => [902, 928], '23cm' => [1240, 1300],
    ];

    /** Prefijo, cifras y sufijo, con posible "/P", "/7"... */
    private const REGEX_INDICATIVO = '~(?<![\w/])(?:[A-Z]{1,3}|\d[A-Z]{1,2}|[A-Z]\d)\d{1,3}[A-Z]{1,4}(?:/[A-Z0-9]{1,4})?(?![\w/])~iu';

    /**
     * Cuántos datos llevará cada fichero, para avisar antes de descargarlo.
     *
     * @return array{contactos: int, con_indicativo: int, registros_adif: int}
     */
    public function resumen(User $user): array
    {
        $contactos = $user->contactos()->withCount(['escuchas' => $this->confirmadas(...)])->get(['id', 'nombre']);
        $conIndicativo = $contactos->filter(fn (Contacto $c) => $this->indicativo($c->nombre) !== null);

        return [
            'contactos' => $contactos->count(),
            'con_indicativo' => $conIndicativo->count(),
            'registros_adif' => (int) $conIndicativo->sum(fn (Contacto $c) => max(1, $c->escuchas_count)),
        ];
    }

    /**
     * CSV de CHIRP. Se omiten las columnas sin datos (potencia, URCALL...):
     * CHIRP usa entonces sus valores por defecto.
     */
    public function chirp(User $user): string
    {
        $salida = fopen('php://temp', 'r+');
        fputcsv($salida, self::COLUMNAS_CHIRP, escape: '');

        foreach ($this->contactos($user) as $indice => $contacto) {
            fputcsv($salida, $this->filaChirp($indice + 1, $contacto), escape: '');
        }

        rewind($salida);

        return stream_get_contents($salida);
    }

    /**
     * ADIF con un registro por escucha. ADIF exige el indicativo, así que solo
     * salen los contactos que lo llevan en el nombre. Sin escuchas confirmadas
     * se usa la fecha de la ficha.
     */
    public function adif(User $user): string
    {
        $user->loadMissing('localizacion');
        $propio = $this->indicativo($user->indicativo);

        $adif = "Radioescucha\n"
            .$this->campo('ADIF_VER', '3.1.5')
            .$this->campo('PROGRAMID', 'Radioescucha')
            .$this->campo('CREATED_TIMESTAMP', now('UTC')->format('Ymd His'))
            ."<EOH>\n\n";

        foreach ($this->contactos($user)->load(['escuchas' => $this->confirmadas(...)]) as $contacto) {
            $indicativo = $this->indicativo($contacto->nombre);
            if ($indicativo === null) {
                continue;
            }

            $frecuencia = (float) $contacto->frecuencia->frecuencia;
            [$modo, $submodo] = self::MODOS_ADIF[$contacto->modo?->nombre] ?? [null, null];
            $comunes = $this->campo('CALL', $indicativo)
                .$this->campo('FREQ', $contacto->frecuencia->frecuencia)
                .$this->campo('BAND', $this->bandaAdif($frecuencia))
                .$this->campo('MODE', $modo)
                .$this->campo('SUBMODE', $submodo)
                .$this->campo('GRIDSQUARE', Locator::deGps($contacto->localizacion?->gps))
                .$this->campo('QTH', $contacto->localizacion?->localidad)
                .$this->campo('STATION_CALLSIGN', $propio)
                .$this->campo('SWL', 'Y');

            foreach ($this->momentos($contacto) as [$fecha, $hora, $gps, $notas]) {
                $adif .= $comunes
                    .$this->campo('QSO_DATE', $fecha)
                    .$this->campo('TIME_ON', $hora)
                    .$this->campo('MY_GRIDSQUARE', Locator::deGps($gps ?? $user->localizacion?->gps))
                    .$this->campo('COMMENT', $notas)
                    ."<EOR>\n";
            }
        }

        return $adif;
    }

    /**
     * Las del receptor SDR solo dicen que hubo señal: no van al libro de
     * guardia hasta que el usuario las confirma.
     */
    private function confirmadas($consulta): void
    {
        $consulta->where('origen', '!=', Escucha::ORIGEN_SDR);
    }

    /**
     * Indicativo que aparece en un texto, en mayúsculas.
     */
    public function indicativo(?string $texto): ?string
    {
        return preg_match(self::REGEX_INDICATIVO, $texto ?? '', $partes) ? strtoupper($partes[0]) : null;
    }

    /**
     * @return Collection<int, Contacto>
     */
    private function contactos(User $user): Collection
    {
        return $user->contactos()->with(ContactoService::RELACIONES)->orderBy('nombre')->orderBy('id')->get();
    }

    /**
     * @return list<string|int>
     */
    private function filaChirp(int $posicion, Contacto $contacto): array
    {
        $frecuencia = $this->frecuenciaExacta($contacto);
        $direccion = $contacto->repetidor?->direccion;
        $offset = abs((float) str_replace(',', '.', $contacto->repetidor?->offset ?? '0'));
        $duplex = $offset > 0 && in_array($direccion, ['+', '-'], true) ? $direccion : '';

        // "Tone" solo emite el tono. Con "TSQL" la emisora quedaría en
        // silencio si el repetidor no lo devuelve.
        $ctcss = (float) $contacto->ctcss?->codigo;
        $dcs = (string) $contacto->dcs?->codigo;
        $conDcs = preg_match('/^[0-7]{1,3}$/', $dcs) && (int) $dcs > 0;
        $conCtcss = $ctcss > 50 && $ctcss < 300;

        return [
            $posicion,
            $this->unaLinea($contacto->nombre),
            sprintf('%.6F', $frecuencia),
            $duplex,
            sprintf('%.6F', $duplex === '' ? 0 : $offset),
            $conCtcss ? 'Tone' : ($conDcs ? 'DTCS' : ''),
            sprintf('%.1F', $conCtcss ? $ctcss : 88.5),
            sprintf('%.1F', $conCtcss ? $ctcss : 88.5),
            sprintf('%03d', $conDcs ? (int) $dcs : 23),
            'NN',
            self::MODOS_CHIRP[$contacto->modo?->nombre] ?? $this->modoHabitual($frecuencia),
            sprintf('%.2F', $this->paso($frecuencia)),
            '',
            $this->unaLinea(collect([
                $contacto->localizacion?->localidad,
                $contacto->localizacion?->provincia,
                $contacto->observaciones,
            ])->filter()->join(' - ')),
        ];
    }

    /**
     * MHz tal como están en la BD (el accessor los recorta a 3 decimales) y,
     * si son un canal de 6,25 kHz redondeado a 4 decimales, los del canal:
     * 446.0063 es 446.00625, y CHIRP rechaza frecuencias fuera de paso.
     */
    private function frecuenciaExacta(Contacto $contacto): float
    {
        $mhz = (float) $contacto->frecuencia->getRawOriginal('frecuencia');
        $canal = round($mhz / 0.00625) * 0.00625;

        return abs($canal - $mhz) < 0.000051 ? $canal : $mhz;
    }

    /** Paso de sintonía en kHz con el que se alcanza la frecuencia. */
    private function paso(float $mhz): float
    {
        $hercios = (int) round($mhz * 1_000_000);

        foreach ([5.0, 12.5, 6.25] as $paso) {
            if ($hercios % (int) ($paso * 1000) === 0) {
                return $paso;
            }
        }

        return 5.0;
    }

    /** Modo más probable cuando el contacto no lo indica. */
    private function modoHabitual(float $mhz): string
    {
        return match (true) {
            $mhz < 30 => 'USB',
            $mhz >= 87.5 && $mhz < 108 => 'WFM',
            $mhz >= 108 && $mhz < 137 => 'AM',
            default => 'FM',
        };
    }

    private function bandaAdif(float $mhz): ?string
    {
        foreach (self::BANDAS_ADIF as $banda => [$desde, $hasta]) {
            if ($mhz >= $desde && $mhz <= $hasta) {
                return $banda;
            }
        }

        return null;
    }

    /**
     * [fecha, hora, gps, notas] en UTC de cada escucha del contacto.
     *
     * @return list<array{string, string, ?string, ?string}>
     */
    private function momentos(Contacto $contacto): array
    {
        if ($contacto->escuchas->isNotEmpty()) {
            return $contacto->escuchas->sortBy('oida_en')
                ->map(fn ($e) => [$e->oida_en->format('Ymd'), $e->oida_en->format('His'), $e->gps, $e->notas])
                ->values()->all();
        }

        // La ficha guarda la hora de España, sin zona. Sin hora no se convierte
        // para no cambiar de día.
        $momento = $contacto->hora === null
            ? Carbon::parse($contacto->fecha, 'UTC')
            : Carbon::parse("{$contacto->fecha} {$contacto->hora}", 'Europe/Madrid')->utc();

        return [[$momento->format('Ymd'), $momento->format('His'), null, $contacto->observaciones]];
    }

    /**
     * Campo de ADIF, vacío si no hay dato. El formato .adi solo admite ASCII.
     */
    private function campo(string $nombre, ?string $valor): string
    {
        $valor = $this->unaLinea(preg_replace('/[^\x20-\x7E]/', '', Str::ascii(preg_replace('/\s+/u', ' ', $valor ?? ''))));

        return $valor === '' ? '' : "<$nombre:".strlen($valor).">$valor ";
    }

    private function unaLinea(?string $texto): string
    {
        return trim(preg_replace('/\s+/u', ' ', $texto ?? ''));
    }
}
