@component('mail::message')
# Hola, {{ $user->nombre }}

Tu cuenta **{{ $user->username }}** lleva sin usarse desde el {{ $conexion->format('d/m/Y') }}.

Si quieres conservarla, entra en la web o en la app antes del **{{ $limite->format('d/m/Y') }}**. No tienes que hacer nada más.

@component('mail::button', ['url' => url('/')])
Entrar en mi cuenta
@endcomponent

Si no entras antes de esa fecha, podremos eliminarla con tus contactos, escuchas, comentarios y mensajes. No se podrán recuperar.

Si has olvidado la contraseña, puedes [cambiarla aquí]({{ route('password.request') }}).

Gracias,
{{ config('app.name') }}
@endcomponent
