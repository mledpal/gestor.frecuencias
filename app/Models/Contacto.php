<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Contacto extends Model
{
    use HasFactory;

    protected $table = 'contacto';

    protected $fillable = ['nombre', 'comprobado', 'fecha', 'hora', 'localizacion_id', 'frecuencia_id', 'user_id', 'observaciones', 'tipo_id', 'privado', 'calidad', 'repetidor_id', 'banda_id', 'modo_id', 'codificacion_id', 'dcs_id', 'ctcss_id', 'favorito'];

    protected $casts = ['ultima_escucha' => 'datetime'];

    /**
     * Relación de un contacto con una frecuencia
     */
    public function frecuencia()
    {
        return $this->belongsTo(Frecuencia::class);
    }

    /**
     * Relación de un contacto con su usuario
     */
    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    /**
     * Relación de un contacto con la localizacion
     */
    public function localizacion()
    {
        return $this->belongsTo(Localizacion::class);
    }

    /**
     * Relación de un contacto con el tipo de contacto que tiene
     */
    public function tipo()
    {
        return $this->belongsTo(TipoContacto::class);
    }

    /**
     * Relación del contacto con un repetidor
     */
    public function repetidor(): BelongsTo
    {
        return $this->belongsTo(Repetidor::class);
    }

    /**
     * Relación del contacto con su banda
     */
    public function banda(): BelongsTo
    {
        return $this->belongsTo(Banda::class);
    }

    /**
     * Relación del contacto con su modo de transmision
     */
    public function modo()
    {
        return $this->belongsTo(ModoTransmision::class);
    }

    /**
     * Relación de una Codificación y su tipo
     */
    public function codificacion()
    {
        return $this->belongsTo(TipoCodificacion::class);
    }

    /**
     * Relación de una Codificación y el Codigo CTCSS
     */
    public function ctcss()
    {
        return $this->belongsTo(Ctcss::class);
    }

    /**
     * Relación de una Codificación y el Codigo DCS
     */
    public function dcs()
    {
        return $this->belongsTo(Dcs::class);
    }

    /**
     * Relación de un contacto con las veces que se ha oído
     */
    public function escuchas(): HasMany
    {
        return $this->hasMany(Escucha::class);
    }

    /**
     * Añade `total_escuchas` y `ultima_escucha` sin cargar el historial.
     */
    public function scopeConResumenEscuchas(Builder $query): void
    {
        $query->withCount('escuchas as total_escuchas')->withMax('escuchas as ultima_escucha', 'oida_en');
    }

    /**
     * Lo mismo que el scope, para un contacto ya cargado.
     */
    public function cargarResumenEscuchas(): static
    {
        return $this->loadCount('escuchas as total_escuchas')->loadMax('escuchas as ultima_escucha', 'oida_en');
    }

    /**
     * Devuelve la hora formateada como H:m
     */
    public function getHoraAttribute()
    {
        if ($this->attributes['hora'] != null) {
            return date('H:i', strtotime($this->attributes['hora']));
        } else {
            return null;
        }
    }
}
