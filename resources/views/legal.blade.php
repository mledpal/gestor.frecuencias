<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('titulo') | Radioescucha</title>
    <meta name="description" content="@yield('descripcion')">
    <link rel="canonical" href="{{ url()->current() }}">
    <link rel="icon" href="/img/logo.webp">
    <style>
        :root { color-scheme: light dark; --fondo: #e9ecef; --texto: #1f2930; --suave: #4a5661; --enlace: #8a4b26; --borde: #b7c0c8; }
        @media (prefers-color-scheme: dark) {
            :root { --fondo: #17191c; --texto: #e6e9ec; --suave: #aeb6be; --enlace: #d8c8a2; --borde: #41474e; }
        }
        body { margin: 0; background: var(--fondo); color: var(--texto); font: 1rem/1.65 system-ui, sans-serif; }
        main { max-width: 44rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
        h1 { font-size: 1.9rem; line-height: 1.2; margin: 0 0 .5rem; }
        h2 { font-size: 1.25rem; line-height: 1.3; margin: 2.25rem 0 .5rem; }
        a { color: var(--enlace); }
        li { margin: .4rem 0; }
        .fecha { color: var(--suave); }
        .tabla { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; }
        th, td { text-align: left; vertical-align: top; padding: .6rem .75rem .6rem 0; border-bottom: 1px solid var(--borde); }
    </style>
</head>

<body>
    <main>
@yield('contenido')
    </main>
</body>

</html>
