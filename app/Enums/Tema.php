<?php

namespace App\Enums;

use Illuminate\Http\Request;

/**
 * Temas visuales de la web. Los colores de cada uno están en
 * resources/css/temas.css, bajo el selector [data-tema="..."].
 */
enum Tema: string
{
    case Grafito = 'grafito';
    case Aluminio = 'aluminio';
    case Acero = 'acero';

    /** Recuerda el último tema usado en el navegador, para la pantalla de acceso. */
    public const COOKIE = 'tema';

    public const MINUTOS_COOKIE = 60 * 24 * 365;

    public static function porDefecto(): self
    {
        return self::Grafito;
    }

    /**
     * Tema de la petición: el del usuario y, sin sesión, el de la cookie.
     */
    public static function deLaPeticion(Request $request): self
    {
        $valor = $request->user() ? $request->user()->tema : $request->cookie(self::COOKIE);

        return (is_string($valor) ? self::tryFrom($valor) : null) ?? self::porDefecto();
    }
}
