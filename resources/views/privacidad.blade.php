@extends('legal')

@php
    $responsable = config('legal.responsable');
    $correo = config('legal.correo');
@endphp

@section('titulo', 'Política de privacidad')
@section('descripcion', 'Qué datos trata Radioescucha en la web y en la app de Android, para qué y cómo borrarlos.')

@section('contenido')
        <h1>Política de privacidad</h1>
        <p class="fecha">Última actualización: 27 de diciembre de 2026</p>

        <p>Esta política explica qué datos trata Radioescucha, tanto en la web radioescucha.es como en su app para Android.</p>

        <h2>Responsable</h2>
        <p>{{ $responsable }}. Para cualquier duda o solicitud sobre tus datos, escribe a
            <a href="mailto:{{ $correo }}">{{ $correo }}</a>.</p>

        <h2>Qué datos tratamos</h2>
        <div class="tabla">
            <table>
                <thead>
                    <tr><th scope="col">Datos</th><th scope="col">Para qué</th></tr>
                </thead>
                <tbody>
                    <tr><td>Nombre de usuario, nombre, apellidos, correo y contraseña. El indicativo es opcional.</td>
                        <td>Crear tu cuenta, dejarte entrar y enviarte los correos del servicio, como el de bienvenida o el de recuperar la contraseña.</td></tr>
                    <tr><td>Foto y localización de tu perfil, si las añades.</td>
                        <td>Mostrar tu foto, permitir que otros usuarios te busquen por localidad o provincia y calcular la distancia y el rumbo a tus contactos.</td></tr>
                    <tr><td>Contactos, frecuencias, localizaciones, observaciones y escuchas que registras.</td>
                        <td>Guardar tu cuaderno de escuchas y, si el contacto no es privado, compartirlo con la comunidad.</td></tr>
                    <tr><td>Comentarios y mensajes.</td><td>Mostrarlos a sus destinatarios.</td></tr>
                    <tr><td>Usuarios que bloqueas y denuncias que envías, con una copia de lo denunciado.</td>
                        <td>Aplicar el bloqueo y revisar si se incumplen las <a href="{{ route('normas') }}">normas de uso</a>.</td></tr>
                    <tr><td>Dirección IP y fecha del último acceso.</td><td>Proteger las cuentas, evitar abusos y avisarte antes de eliminar una cuenta sin uso.</td></tr>
                    <tr><td>Datos de la verificación en dos pasos, si la activas.</td><td>Comprobar tu código al entrar. Se guardan cifrados.</td></tr>
                </tbody>
            </table>
        </div>
        <p>No mostramos anuncios, no usamos herramientas de analítica y no vendemos tus datos.</p>

        <h2>Ubicación del dispositivo</h2>
        <p>La app de Android pide permiso de ubicación solo cuando eliges usarla: para rellenar la posición de un contacto
            o para guardar dónde estabas al apuntar una escucha. Esta última opción viene desactivada. La app no obtiene tu
            ubicación en segundo plano, y puedes usarla sin conceder el permiso.</p>

        <h2>Qué ven los demás</h2>
        <ul>
            <li>Los usuarios registrados pueden ver tu nombre de usuario, tu indicativo y tu foto. No ven tu correo, tu nombre ni tus apellidos.</li>
            <li><strong>Los contactos nuevos son visibles para los demás usuarios salvo que los marques como privados.</strong>
                Se ven con su localización, incluidas las coordenadas, y sus observaciones.</li>
            <li>De tus escuchas, los demás solo ven la fecha y la calidad en los contactos no privados. Tus notas y la ubicación de cada escucha solo las ves tú.</li>
            <li>Los comentarios los ven los usuarios registrados. Los mensajes solo se muestran a quien los envía y a quien los recibe, pero no van cifrados de extremo a extremo.</li>
            <li>Los administradores pueden acceder a los datos de las cuentas y del servicio para gestionarlo y mantenerlo, y revisan las denuncias. No decimos a nadie quién le ha denunciado o bloqueado.</li>
        </ul>

        <h2>Por qué podemos tratarlos</h2>
        <ul>
            <li>Para prestarte el servicio que pides al crear la cuenta.</li>
            <li>Con tu consentimiento, en el caso de la ubicación del dispositivo. Puedes retirarlo en los ajustes de Android.</li>
            <li>Por interés legítimo en mantener el servicio seguro, en el caso de la IP, el último acceso y las denuncias.</li>
        </ul>

        <h2>Servicios de terceros</h2>
        <ul>
            <li><strong>Google Maps y servicios de Google Play:</strong> muestran los mapas y obtienen la ubicación en Android.
                Consulta la <a href="https://policies.google.com/privacy?hl=es">política de privacidad de Google</a>.</li>
            <li><strong>Pusher:</strong> entrega al instante los mensajes y comentarios, cuyo contenido pasa por sus servidores.
                Consulta la <a href="https://pusher.com/legal/privacy-policy/">política de privacidad de Pusher</a>.</li>
            <li><strong>Bunny Fonts:</strong> sirve las tipografías de la web, para lo que recibe tu dirección IP.
                Consulta <a href="https://fonts.bunny.net/about">su información</a>.</li>
        </ul>
        <p>Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico Europeo, con las garantías que indican en sus políticas.</p>

        <h2>Cookies y almacenamiento</h2>
        <p>La web usa solo cookies propias necesarias: la de sesión, la de seguridad de los formularios, la de «Recordarme»
            si la marcas (7 días) y la que recuerda tu tema. También guarda en tu navegador algunas preferencias de uso.</p>
        <p>La app guarda en tu móvil la sesión, tus preferencias, una copia de tus contactos para usarla sin conexión y lo
            que esté pendiente de enviar. Al cerrar sesión se borra la copia de los contactos, pero no lo pendiente.</p>

        <h2 id="borrar">Cuánto los guardamos y cómo borrarlos</h2>
        <p>Guardamos tus datos mientras tengas la cuenta. Si llevas más de 3 meses sin usarla, podemos avisarte por correo y,
            si no vuelves en 30 días, eliminarla. Puedes borrarla cuando quieras desde tu perfil, en la web o en la
            app, confirmando tu contraseña. Si no puedes entrar, pídelo por correo a
            <a href="mailto:{{ $correo }}?subject=Borrar%20mi%20cuenta">{{ $correo }}</a> desde la dirección con la que te registraste.</p>
        <ul>
            <li>Al borrar la cuenta se eliminan tus datos de usuario, tu foto, contactos, escuchas, comentarios y mensajes, también los que enviaste a otras personas.</li>
            <li>Las frecuencias y localizaciones que añadiste pueden seguir en el catálogo común, sin relación con tu cuenta.</li>
            <li>Las denuncias que enviaste se conservan sin relación con tu cuenta. Las que recibiste se eliminan.</li>
        </ul>

        <h2>Tus derechos</h2>
        <p>Puedes pedir el acceso a tus datos, su rectificación, supresión o portabilidad, y la limitación u oposición a su
            tratamiento, escribiendo a <a href="mailto:{{ $correo }}">{{ $correo }}</a>. Si crees que no hemos atendido bien
            tu solicitud, puedes reclamar ante la <a href="https://www.aepd.es">Agencia Española de Protección de Datos</a>.</p>

        <h2>Menores</h2>
        <p>Radioescucha no está dirigida a menores de 14 años. Si crees que un menor de esa edad ha creado una cuenta, avísanos para eliminarla.</p>

        <h2>Cambios</h2>
        <p>Si cambiamos esta política, publicaremos aquí la nueva versión con su fecha.</p>
@endsection
