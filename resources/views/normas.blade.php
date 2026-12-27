@extends('legal')

@php
    $responsable = config('legal.responsable');
    $correo = config('legal.correo');
@endphp

@section('titulo', 'Normas de uso')
@section('descripcion', 'Qué se puede publicar en Radioescucha, qué no y cómo denunciar o bloquear a otros usuarios.')

@section('contenido')
        <h1>Normas de uso</h1>
        <p class="fecha">Última actualización: 26 de diciembre de 2026</p>

        <p>Radioescucha es un cuaderno de escuchas y un punto de encuentro para aficionados a la radio, en la web
            radioescucha.es y en su app para Android. Al crear una cuenta aceptas estas normas. El responsable del servicio
            es {{ $responsable }}.</p>

        <h2>Tu cuenta</h2>
        <ul>
            <li>Debes tener al menos 14 años.</li>
            <li>No te hagas pasar por otra persona ni uses un indicativo que no sea tuyo.</li>
            <li>Tú respondes de lo que publicas y de cumplir la ley de tu país sobre la escucha de emisiones de radio.</li>
        </ul>

        <h2>Lo que no se permite</h2>
        <p>En contactos, comentarios, mensajes, nombres de usuario y fotos de perfil no se admite:</p>
        <ul>
            <li>Acosar, amenazar o insultar a nadie.</li>
            <li>El odio o la discriminación hacia personas o grupos.</li>
            <li>El contenido sexual o la violencia explícita.</li>
            <li>Cualquier contenido que sexualice, explote o ponga en peligro a menores. Se elimina de inmediato y se comunica a las autoridades.</li>
            <li>Publicar datos personales de otros sin su permiso, o el contenido de comunicaciones privadas.</li>
            <li>El correo basura, los engaños y la publicidad.</li>
            <li>Cualquier otra actividad ilegal, o intentar dañar el servicio.</li>
        </ul>

        <h2>Denunciar y bloquear</h2>
        <ul>
            <li>Puedes denunciar un contacto, un comentario, un mensaje o a un usuario desde la propia web o la app. Revisamos las denuncias y no decimos quién las envía.</li>
            <li>Si bloqueas a un usuario, dejáis de ver lo que publica el otro y no podréis enviaros mensajes. Puedes desbloquearlo desde tu perfil.</li>
            <li>También puedes escribirnos a <a href="mailto:{{ $correo }}">{{ $correo }}</a>.</li>
        </ul>

        <h2>Qué hacemos si se incumplen</h2>
        <p>Podemos eliminar el contenido y, si es grave o se repite, la cuenta. Si crees que nos hemos equivocado, escríbenos y lo revisaremos.</p>

        <h2>El servicio</h2>
        <p>Lo que publicas sigue siendo tuyo; solo nos permites guardarlo y mostrarlo en Radioescucha mientras lo tengas publicado.
            Las frecuencias y ubicaciones las aportan los usuarios y pueden tener errores.</p>
        <p>El uso de tus datos se explica en la <a href="{{ route('privacidad') }}">política de privacidad</a>.</p>
@endsection
