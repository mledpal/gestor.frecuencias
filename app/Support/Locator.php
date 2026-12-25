<?php

namespace App\Support;

/**
 * Locator Maidenhead de 6 caracteres a partir de "latitud, longitud". Mismas
 * reglas que resources/js/Helpers/locator.js y Locator.kt en la app.
 */
class Locator
{
    public static function deGps(?string $gps): ?string
    {
        $partes = array_map('trim', explode(',', $gps ?? ''));

        if (count($partes) !== 2 || ! is_numeric($partes[0]) || ! is_numeric($partes[1])) {
            return null;
        }

        [$latitud, $longitud] = array_map('floatval', $partes);

        if (abs($latitud) > 90 || abs($longitud) > 180) {
            return null;
        }

        // El polo norte y el antimeridiano caen en la última cuadrícula.
        $lon = min($longitud + 180, 359.999999);
        $lat = min($latitud + 90, 179.999999);

        return chr(65 + intdiv((int) $lon, 20))
            .chr(65 + intdiv((int) $lat, 10))
            .intdiv((int) $lon % 20, 2)
            .((int) $lat % 10)
            .chr(97 + (int) (fmod($lon, 2) * 12))
            .chr(97 + (int) (fmod($lat, 1) * 24));
    }
}
