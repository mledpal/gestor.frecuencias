<?php

namespace App\Models;

use App\Enums\MotivoDenuncia;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Aviso de un usuario sobre un comentario, mensaje, contacto o usuario.
 * Está pendiente mientras `resuelta_en` sea null.
 */
class Denuncia extends Model
{
    public const TIPOS = [
        'comentario' => Comentario::class,
        'mensaje' => Mensaje::class,
        'contacto' => Contacto::class,
        'usuario' => User::class,
    ];

    protected $table = 'denuncias';

    protected $fillable = [
        'denunciante_id', 'denunciado_id', 'tipo', 'elemento_id', 'motivo',
        'detalle', 'extracto', 'resolucion', 'resuelta_por', 'resuelta_en',
    ];

    protected $casts = [
        'motivo' => MotivoDenuncia::class,
        'resuelta_en' => 'datetime',
    ];

    public function denunciante(): BelongsTo
    {
        return $this->belongsTo(User::class, 'denunciante_id');
    }

    public function denunciado(): BelongsTo
    {
        return $this->belongsTo(User::class, 'denunciado_id');
    }
}
