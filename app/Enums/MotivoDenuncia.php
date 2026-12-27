<?php

namespace App\Enums;

/**
 * Motivos para denunciar. La web (Helpers/moderacion.js) y la app
 * (core/util/Moderacion.kt) tienen su copia: si cambias unos, cambia los otros.
 */
enum MotivoDenuncia: string
{
    case Spam = 'spam';
    case Acoso = 'acoso';
    case Odio = 'odio';
    case Sexual = 'sexual';
    case Menores = 'menores';
    case Privacidad = 'privacidad';
    case Ilegal = 'ilegal';
    case Otro = 'otro';
}
