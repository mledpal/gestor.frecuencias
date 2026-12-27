<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;


use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Faker\Core\File;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'users';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'username',
        'nombre',
        'apellidos',
        'indicativo',
        'email',
        'password',
        'photo',
        'qsl',
        'localizacion_id',
        'ip',
        'ultima_conexion'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'dos_pasos_secreto',
        'dos_pasos_codigos',
        'dos_pasos_activado_en',
        'dos_pasos_ultimo_paso',
        'dos_pasos_fallos',
        'dos_pasos_bloqueado_hasta',
        'novedades_vistas',
        'aviso_inactividad_en',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'dos_pasos_secreto' => 'encrypted',
        'dos_pasos_codigos' => 'encrypted:array',
        'dos_pasos_activado_en' => 'datetime',
        'dos_pasos_ultimo_paso' => 'integer',
        'dos_pasos_fallos' => 'integer',
        'dos_pasos_bloqueado_hasta' => 'datetime',
        'aviso_inactividad_en' => 'datetime',
    ];

    /**
     * Función que devuelve true si la verificación en dos pasos está activa
     */
    public function tieneDosPasos(): bool
    {
        return $this->dos_pasos_activado_en !== null;
    }

    /**
     * La verificación en dos pasos es obligatoria para los administradores
     */
    public function requiereDosPasos(): bool
    {
        return $this->isAdmin || $this->isRoot;
    }

    public function debeActivarDosPasos(): bool
    {
        return ! $this->tieneDosPasos() && $this->requiereDosPasos();
    }

    /**
     * Relación de un usuario con sus comentarios
     */
    public function comentarios()
    {
        return $this->hasMany(Comentario::class);
    }

    /**
     * Relación del usuario con los mensajes enviados
     */
    public function enviados()
    {
        return $this->hasMany(Mensaje::class, 'remitente_id', 'id');
    }

    /**
     * Relación del usuario con los mensajes enviados
     */
    public function recibidos()
    {
        return $this->hasMany(Mensaje::class, 'destinatario_id', 'id');
    }


    /**
     * Relación de un usuario con sus múltiples contactos
     */
    public function contactos(): HasMany
    {
        return $this->hasMany(Contacto::class);
    }

    /**
     * Usuarios a los que este ha bloqueado
     */
    public function bloqueados(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'bloqueos', 'user_id', 'bloqueado_id')->withTimestamps();
    }

    /**
     * Denuncias recibidas, sobre el usuario o sobre su contenido
     */
    public function denuncias(): HasMany
    {
        return $this->hasMany(Denuncia::class, 'denunciado_id');
    }

    /**
     * Datos del listado de administración, para la web y la app
     */
    public function scopeConResumenAdmin(Builder $query): void
    {
        $query->select('users.*')
            // CURRENT_TIMESTAMP se guarda en la zona horaria de MySQL, no en UTC.
            ->selectRaw('UNIX_TIMESTAMP(users.ultima_conexion) as conexion_unix')
            ->with('localizacion', 'roles')
            ->withCount([
                'contactos',
                'contactos as frecuencias_localizadas_count' => fn ($contactos) => $contactos
                    ->whereHas('localizacion', fn ($localizacion) => $localizacion->whereNotNull('gps')->where('gps', '!=', '')),
                'denuncias as denuncias_pendientes_count' => fn ($denuncias) => $denuncias->whereNull('resuelta_en'),
            ]);
    }

    /**
     * Última conexión en ISO y UTC. Solo con `conResumenAdmin()`
     */
    public function getConectadoEnAttribute(): ?string
    {
        return isset($this->attributes['conexion_unix'])
            ? Carbon::createFromTimestampUTC($this->attributes['conexion_unix'])->toJSON()
            : null;
    }

    /**
     * Relación de un usuario con sus roles
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Rol::class, 'users_roles');
    }

    /**
     * Relación de un usuario con su localización
     */
    public function localizacion(): BelongsTo
    {
        return $this->belongsTo(Localizacion::class);
    }


    /**
     *  Función que devuelve el nombre completo
     */
    public function getFullNameAttribute()
    {
        return $this->nombre . " " . $this->apellidos;
    }

    /**
     * Función que devuelve la dirección completa
     */
    public function getDireccionCompletaAttribute()
    {
        if ($this->localizacion) {
            return $this->localizacion->calle . ' ' . $this->localizacion->localidad . ' ' . $this->localizacion->provincia;
        } else {
            return null;
        }
    }

    /**
     * Función que devuelve las coordenadas GPS
     */
    public function getGPSAttribute()
    {
        return $this->localizacion?->gps;
    }

    /**
     * Función que devuelve la ruta completa de las imágenes de usuario
     */
    protected function photo(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $value ? '/images/' . $value : '/img/default_user.webp',
        );
    }

    /**
     * Función que devuelve true si el usuario es admin
     */
    public function getisAdminAttribute()
    {
        // Usa la relación ya cargada cuando esté disponible para evitar N+1.
        return $this->roles->contains('id', 2);
    }


    /**
     * Función que devuelve true si el usuario es Root
     */
    public function getisRootAttribute()
    {
        return $this->roles->contains('id', 1);
    }


    /**
     * Upload de las imágenes del usuario
     *
     * @param upfile $archivo
     * @param string $ruta
     * @return \Illuminate\Http\Response
     */
    public static function setArchivo($archivo, $ruta, $actual = false)
    {
        if ($archivo) {

            //Elimino el fichero antiguo
            if ($actual) {
                Storage::disk('images')->delete($actual);
            }

            $disk = Storage::disk('images')->put($ruta, $archivo);

            return $disk;
        } else {
            return false;
        }
    }
}
