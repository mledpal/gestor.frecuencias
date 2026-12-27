<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

/**
 * Avisa a un usuario de que su cuenta podrá eliminarse si no vuelve a entrar.
 */
class AvisoInactividad extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public User $user, public Carbon $conexion, public Carbon $limite) {}

    public function build(): static
    {
        return $this->markdown('emails.users.inactividad')
            ->subject('¿Quieres conservar tu cuenta de RadioEscucha.es?');
    }
}
