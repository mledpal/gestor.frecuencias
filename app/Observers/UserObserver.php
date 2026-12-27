<?php

namespace App\Observers;

use App\Mail\UserCreated;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;

class UserObserver
{
    /**
     * Handle the User "created" event.
     */
    public function created(User $user): void
    {
        Mail::to($user->email)->send(new UserCreated($user));
    }

    /**
     * Handle the User "updated" event.
     */
    public function updated(User $user): void
    {
        //
    }

    /**
     * Borra lo que las claves ajenas no eliminan, sea quien sea el que borra la
     * cuenta: accesos de la app, enlace de recuperación y foto de perfil.
     */
    public function deleted(User $user): void
    {
        $user->tokens()->delete();
        Password::deleteToken($user);

        if ($foto = $user->getRawOriginal('photo')) {
            Storage::disk('images')->delete($foto);
        }
    }

    /**
     * Handle the User "restored" event.
     */
    public function restored(User $user): void
    {
        //
    }

    /**
     * Handle the User "force deleted" event.
     */
    public function forceDeleted(User $user): void
    {
        //
    }
}
