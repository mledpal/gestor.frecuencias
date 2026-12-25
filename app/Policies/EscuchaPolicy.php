<?php

namespace App\Policies;

use App\Models\Escucha;
use App\Models\User;

/**
 * Las escuchas son del dueño del contacto. Verlas y registrarlas se autoriza
 * sobre el propio contacto (ContactoPolicy).
 */
class EscuchaPolicy
{
    public function update(User $user, Escucha $escucha): bool
    {
        return $escucha->contacto->user_id === $user->id;
    }

    public function delete(User $user, Escucha $escucha): bool
    {
        return $escucha->contacto->user_id === $user->id;
    }
}
