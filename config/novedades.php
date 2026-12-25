<?php

/*
| Cartel de novedades que se ve una vez al entrar, en la web y en la app.
| Para anunciar algo nuevo, cambia `version` (máx. 20 caracteres) y los
| puntos: quien ya cerró el cartel lo volverá a ver. `en` limita un punto a
| 'web' o 'android'; sin él sale en los dos. `icono` es de Font Awesome.
*/

return [
    'version' => '2026-12-25-sdr',

    'puntos' => [
        [
            'icono' => 'fa-ear-listen',
            'titulo' => 'Historial de escuchas',
            'texto' => 'Pulsa «Lo acabo de oír» en un contacto para apuntar cada vez que lo escuches.',
        ],
        [
            'icono' => 'fa-fire',
            'titulo' => 'Mapa de actividad',
            'texto' => 'Descubre a qué horas y qué días hay más movimiento.',
        ],
        [
            'icono' => 'fa-compass',
            'titulo' => 'Locator, distancia y rumbo',
            'texto' => 'En la ficha de cada contacto, desde la ubicación de tu cuenta.',
        ],
        [
            'icono' => 'fa-file-export',
            'titulo' => 'Exportar a CHIRP y ADIF',
            'texto' => 'Lleva tus frecuencias al walkie o tus escuchas al libro de guardia, desde el menú.',
            'en' => 'web',
        ],
        [
            'icono' => 'fa-tower-broadcast',
            'titulo' => 'Conecta tu SDR#',
            'texto' => 'Sintoniza tus contactos con un clic, escanéalos y apunta lo que se oye, desde el menú.',
            'en' => 'web',
        ],
        [
            'icono' => 'fa-signal',
            'titulo' => 'Sin cobertura también',
            'texto' => 'Consulta tus contactos y apunta escuchas o contactos nuevos: se envían al recuperar la conexión.',
            'en' => 'android',
        ],
    ],
];
