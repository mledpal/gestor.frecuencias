<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NovedadesController extends Controller
{
    /**
     * Novedades de una plataforma ('web' o 'android').
     *
     * @return array{version: string, puntos: list<array<string, string>>}
     */
    public static function para(string $plataforma): array
    {
        return [
            'version' => config('novedades.version'),
            'puntos' => collect(config('novedades.puntos'))
                ->filter(fn (array $punto) => ($punto['en'] ?? $plataforma) === $plataforma)
                ->map(fn (array $punto) => collect($punto)->except('en')->all())
                ->values()->all(),
        ];
    }

    /** La app recuerda en el propio dispositivo cuáles ha enseñado. */
    public function android()
    {
        return response()->json(self::para('android'));
    }

    /** El usuario ha cerrado el cartel en la web. */
    public function vistas(Request $request)
    {
        $request->user()->forceFill(['novedades_vistas' => config('novedades.version')])->save();

        return response()->noContent();
    }
}
