<?php

namespace App\Http\Controllers;

use App\Services\ExportarService;
use Illuminate\Http\Request;

class ExportarController extends Controller
{
    public function __construct(private ExportarService $servicio) {}

    public function resumen(Request $request)
    {
        return response()->json($this->servicio->resumen($request->user()));
    }

    public function descargar(Request $request, string $formato)
    {
        [$contenido, $extension] = $formato === 'chirp'
            ? [$this->servicio->chirp($request->user()), 'csv']
            : [$this->servicio->adif($request->user()), 'adi'];

        return response()->streamDownload(
            function () use ($contenido) {
                echo $contenido;
            },
            "radioescucha-$formato-".now()->format('Y-m-d').".$extension",
            ['Content-Type' => $extension === 'csv' ? 'text/csv; charset=UTF-8' : 'text/plain; charset=US-ASCII'],
        );
    }
}
