<?php

/*
| Datos del responsable que muestra la política de privacidad (/privacidad).
| Mientras falte alguno, la página responde 404: así no se publica a medias.
*/

return [
    'responsable' => env('LEGAL_RESPONSABLE'),
    'correo' => env('LEGAL_CORREO'),
];
