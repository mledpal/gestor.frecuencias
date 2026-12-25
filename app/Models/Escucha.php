<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Cada una de las veces que se ha oído un contacto. Las notas y el GPS son
 * privados: hacia el cliente sale siempre a través de EscuchaResource.
 */
class Escucha extends Model
{
    public const ORIGEN_MANUAL = 'manual';

    protected $table = 'escucha';

    protected $fillable = ['uuid', 'oida_en', 'calidad', 'notas', 'gps', 'origen'];

    protected $casts = [
        'oida_en' => 'datetime',
        'calidad' => 'integer',
    ];

    /**
     * Relación de una escucha con su contacto
     */
    public function contacto(): BelongsTo
    {
        return $this->belongsTo(Contacto::class);
    }
}
