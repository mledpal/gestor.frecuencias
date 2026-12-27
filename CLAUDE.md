# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

"Gestor de Frecuencias" (radioescucha.es): app Laravel 13 (PHP ≥ 8.4) + Inertia 3 + React 19 para que radioaficionados registren *contactos* (escuchas) asociados a una frecuencia y una localización, con mensajería en tiempo real y panel de administración. El código, los comentarios y los nombres de dominio están en **español** — mantén ese idioma al añadir código.

## Comandos

```bash
# Arranque (dos consolas)
php artisan serve
yarn dev

# Instalación inicial
composer install && yarn install
php artisan key:generate && php artisan storage:link
php artisan migrate --seed          # crea antes la BD `frecuencias`

# Build de frontend (también sirve para validar que el JSX compila)
yarn build          # == npx vite build

# Tests PHP (PHPUnit 13)
php artisan test
php artisan test --testsuite=Feature
php artisan test tests/Feature/a02_ContactoTest.php
php artisan test --filter=nombre_del_metodo

# Tests JS (Jest; `yarn test` arranca en modo --watchAll)
npx jest
npx jest resources/js/tests/Helpers/getContactos.test.js

# Formato PHP
./vendor/bin/pint            # el repo NO está formateado entero: formatea solo lo que toques
```

`yarn lint` funciona (ESLint 10, config plana en `eslint.config.js`), pero el código arrastra errores previos (sobre todo `no-unused-vars`); para validar que compila usa `yarn build`.

## Tests: gotchas de infraestructura

- Los tests Feature corren contra **MySQL real**, base `test_frecuencias` (ver `phpunit.xml`); el host sale del `.env`. No es SQLite en memoria — la base debe existir.
- `User::isAdmin` / `isRoot` dependen de **ids de rol fijos** (1 = root, 2 = admin, 4 = user), sembrados por `TablaRoles`.
- Con `RefreshDatabase` MySQL no resetea el autoincremento en el rollback. Por eso los roles se siembran **una sola vez** vía `protected bool $seed = true; protected string $seeder = TablaRoles::class;` en [FixtureTestCase.php](tests/Feature/FixtureTestCase.php), nunca desde `setUp()`; si se hace en `setUp()` los ids se desplazan y `isAdmin` se rompe.
- Los tests Feature heredan de [FixtureTestCase](tests/Feature/FixtureTestCase.php), que crea `$usuario`, `$admin`, `$frecuencia` y `$localizacion` propios.
- `UserFactory` devuelve la contraseña **en texto plano**; el cast `'password' => 'hashed'` del modelo la hashea con `BCRYPT_ROUNDS=4`. No hardcodear hashes bcrypt cost-10.

## Arquitectura

### Backend (Laravel 13, estructura pre-11 con `app/Http/Kernel.php` y providers clásicos)

- **Inertia**, no API REST: los controladores devuelven `Inertia::render('Inicio', [...])` o `back()`. `routes/api.php` está prácticamente vacío. Algunos endpoints AJAX (`ajax/contacto/*`, `mensajes/*`) sí devuelven JSON.
- Rutas web agrupadas por controlador con `Route::controller(...)` dentro de un único `middleware('auth')` en [routes/web.php](routes/web.php).
- **Modelo de datos**: `Contacto` es el agregado central; apunta por `belongsTo` a `Frecuencia`, `Localizacion`, `TipoContacto`, `Repetidor`, `Banda`, `ModoTransmision`, `TipoCodificacion`, `Ctcss`, `Dcs` y `User`. Los nombres de tabla son en singular y explícitos (`protected $table = "contacto"`).
  - `Frecuencia` y `Localizacion` se comportan como **catálogos deduplicados**: al crear/actualizar un contacto se busca la fila existente (misma frecuencia, o misma localidad+provincia+país+gps) y solo se crea si no existe. Lo mismo con `Repetidor` (offset + dirección). Esta deduplicación es intencionada — ver la nota del README sobre la remodelación de relaciones.
  - Un usuario no puede tener dos contactos con la misma frecuencia + localización (validación explícita en `ContactoController::crear`).
- **Historial de escuchas**: `Escucha` (tabla `escucha`) guarda cada vez que se oye un contacto; la fecha y hora del contacto son las de su ficha. `EscuchaController` responde JSON y lo comparten web y API. `oida_en` va en UTC y se recibe con zona horaria. Las notas y el GPS solo los ve el dueño: devuelve siempre las escuchas con `EscuchaResource`, nunca el modelo. Los listados de contactos usan `conResumenEscuchas()` (`total_escuchas`, `ultima_escucha`).
- **Actividad**: `ActividadService` agrupa las escuchas en `celdas[lunes..domingo][0..23]` en la zona horaria que pide el cliente. La conversión se hace en PHP, no en SQL, por el horario de verano.
- **Exportar**: `ExportarService` genera el CSV de CHIRP y el ADIF (solo contactos propios). ADIF exige indicativo: solo salen los contactos que lo llevan en el nombre, con un registro por escucha en UTC. Un modo nuevo en el catálogo hay que añadirlo a `MODOS_CHIRP` y `MODOS_ADIF`.
- **Novedades**: el cartel que sale al entrar se escribe en [config/novedades.php](config/novedades.php), para web y Android. Cambiar `version` hace que todos lo vuelvan a ver. La web guarda la vista en `users.novedades_vistas`; la app, en el móvil.
- **Moderación**: bloqueos y denuncias están en `ModeracionService`, con un único `ModeracionController` para web y API. El bloqueo es recíproco: todo listado nuevo con contenido de otros usuarios debe excluir `idsOcultos()`. Las denuncias guardan una copia del texto y se revisan en el panel de administración. Los motivos (`MotivoDenuncia`) están copiados en `Helpers/moderacion.js` y `core/util/Moderacion.kt`.
- **Última conexión**: `RegistraActividad` (grupos `web` y `api`) actualiza `users.ultima_conexion` como mucho cada 5 minutos por usuario. Se guarda en la zona horaria de MySQL: para mostrarla o compararla usa `conectado_en` (ISO en UTC), que da `User::conResumenAdmin()`.
- **Listado de usuarios (admin)**: se filtra y ordena en el cliente; las reglas de `Helpers/filtrosUsuarios.js` están copiadas en `core/util/FiltrosUsuarios.kt` (comparten casos de test).
- **Cuentas inactivas**: `InactividadService` avisa por correo, a petición de un admin, a quien lleva 90 días sin conectarse y da 30 para volver. No borra cuentas. `aviso_inactividad_en` vuelve a `null` al usar la cuenta (`RegistraActividad`). Los plazos están copiados en `filtrosUsuarios.js`, `FiltrosUsuarios.kt` y la página de privacidad.
- **Borrar una cuenta**: `UserObserver::deleted` elimina la foto y los accesos, sea cual sea la vía.
- **Páginas legales**: `/privacidad` y `/normas` dan 404 si faltan `LEGAL_RESPONSABLE` o `LEGAL_CORREO` en el `.env`. Google Play exige que estén publicadas.
- **Sentinel `-1`**: los selects del frontend usan `-1` para "Desconocido"/"Ninguno". `ContactoController::normalizarSelects()` lo convierte a `null` antes de persistir, y [ConstruyeSelectsDeContacto](app/Http/Controllers/Concerns/ConstruyeSelectsDeContacto.php) añade la opción `-1` al construir los catálogos. Cualquier campo `*_id` nuevo con esa semántica debe añadirse a ambos sitios.
- **Autorización**: policies auto-descubiertas (`ContactoPolicy`, `ComentarioPolicy`), invocadas con `$this->authorize(...)` en los controladores. Los chequeos de admin en cambio usan los accessors `$user->isAdmin` / `$user->isRoot` basados en ids de rol.
- **Verificación en dos pasos (TOTP)**: toda la lógica está en [DosPasosService](app/Services/DosPasosService.php), compartida por web y API. Es opcional para usuarios y obligatoria para admin/root (middleware `dos_pasos`, [ExigeDosPasos](app/Http/Middleware/ExigeDosPasos.php)); toda ruta autenticada nueva debe llevarlo. El login web deja el usuario pendiente en sesión y redirige a `/login/codigo`; la API responde 409 si falta `codigo`. Los fallos se cuentan en `users`, no en caché, para que vaciarla no los reinicie. El secreto va cifrado con `APP_KEY`: si se cambia la clave, hay que volver a activarla. "Recordarme" dura 7 días (`remember` en `config/auth.php`). En los tests, un admin necesita `dos_pasos_activado_en`.
- **Accessors con efectos visibles**: `Frecuencia::getFrecuenciaAttribute` formatea siempre a 3–4 decimales; `Contacto::getHoraAttribute` formatea la hora; `User::photo` devuelve `/images/...` o la imagen por defecto. Al comparar valores en queries o tests, ten en cuenta que el valor leído del modelo ya viene transformado.
- **Middleware Inertia**: [HandleInertiaRequests](app/Http/Middleware/HandleInertiaRequests.php) comparte `auth.user` **con la relación `roles` ya cargada** (el frontend la asume siempre presente) y las rutas de Ziggy.
- **Tiempo real**: eventos `NuevoMensaje` / `NuevoComentario` (`ShouldBroadcast`) sobre canales públicos con nombre determinista (`canal-{idMenor}-{idMayor}-mensajes`). Broadcaster configurable entre Pusher y Ably.
- **Imágenes de perfil**: disco `images` (`storage/app/images`) enlazado a `public/images` vía `php artisan storage:link`; subida mediante `User::setArchivo()`.
- `php artisan make:service Nombre` crea `app/Services/NombreService.php` (comando propio, [MakeService.php](app/Console/Commands/MakeService.php)).

### API móvil (`/api/v1`) y app Android (`.app/`)

- `routes/api.php` expone una API REST JSON con tokens Sanctum (`Authorization: Bearer`) para la app Android de `.app/` (Kotlin + Compose, ver su README). Controladores en `app/Http/Controllers/Api/V1`, recursos en `app/Http/Resources` (sin envoltorio `data`), admin tras `can:admin`.
- La lógica de contactos y mensajes está en `ContactoService` / `MensajeService`, compartida por los controladores web e API: los cambios de reglas de negocio van ahí.
- **Aspecto de la app**: usa los mismos temas que la web. Los tokens de `temas.css` están copiados en `.app/.../ui/theme/Tema.kt` y las reglas de `filtrosContactos.js` y `espectro.js` en `core/util`: si cambias unos, cambia los otros. El tema se sincroniza por `PUT /api/v1/perfil/tema`.
- **Sin conexión**: `ContactosRepositorio` guarda una copia de contactos y catálogos y `PendientesRepositorio` una cola de escuchas y contactos nuevos, por usuario. Las escuchas llevan un `uuid` (único por contacto) para reenviarlas sin duplicar. Editar o borrar sí exige conexión.
- **Locator, distancia y rumbo** y los niveles del mapa de actividad se calculan en el cliente: `Helpers/locator.js` y `Helpers/actividad.js` tienen su copia en `core/util/Locator.kt` y `MapaCalor.kt`, y el locator también en `App\Support\Locator`. Si cambias uno, cambia los otros (comparten casos de test).
- Canales privados para la app: `POST /api/broadcasting/auth` con `auth:sanctum`.
- Tests en `tests/Feature/Api`.

### Receptor SDR# (`.sdr/`)

- Plugin de SDR# en C# (ver su [README](.sdr/README.md)). La web habla con él directamente en `http://localhost:8173`; el servidor no interviene. El plugin detecta y escanea (el navegador frena las pestañas ocultas) y la web guarda las detecciones con el `uuid` que traen.
- [SdrProvider](resources/js/Components/Sdr/SdrProvider.jsx) tiene su propio contexto (`useSdr`) porque cambia cada segundo: no lo pases a `AppContext`. La clave y los ajustes van en `localStorage`.
- Las escuchas detectadas llevan `origen = 'sdr'`: indican señal, no quién hablaba. No salen en el ADIF hasta que el usuario las confirma. Si varios contactos comparten la frecuencia, se le pregunta de quién era.
- La tolerancia de frecuencia está en `Helpers/sdr.js` y en `Vigilante.cs`: si cambias una, cambia la otra. Un modo nuevo en el catálogo hay que añadirlo a `MODOS_SDR`.
- Tests: `dotnet test .sdr/Pruebas`. Las DLL de SDR# (`.sdr/refs`) no se pueden subir al repositorio.

### Frontend (React 19 + Inertia 3 + Tailwind 4)

- **Tailwind 4 se configura en CSS**: tema, plugins y safelist (`@source inline`) están en [app.css](resources/css/app.css); no hay `tailwind.config.js` ni PostCSS. No mezcles clases contradictorias en un elemento (`flex-row flex-col`): el orden de salida no es el de la v3.
- **Temas por usuario** (grafito, aluminio, acero): `users.tema` + enum [Tema](app/Enums/Tema.php); el servidor escribe `data-tema` en `<html>` y una cookie lo recuerda en el acceso. Los colores están en [temas.css](resources/css/temas.css): en componentes usa siempre los tokens (`bg-panel`, `text-texto`, `text-rotulo`, `bg-campo`, `border-escborde`, `text-enlace`, `.accion`, `.tecla`), nunca colores fijos ni `dark:`.
- Los contactos se ven como lista o como tabla en `MainPage` ([ListaContactos](resources/js/Components/Contactos/ListaContactos.jsx) / [TablaContactos](resources/js/Components/Contactos/TablaContactos.jsx)); la preferencia va en `localStorage` ([useVistaTabla](resources/js/hooks/useVistaTabla.js)). El color del tipo de contacto sale de la BD y se atenúa con `.tinte-tipo`.
- **Escritorio sin contacto abierto**: [Portada](resources/js/Components/Portada/Portada.jsx) muestra totales, mapa y espectro. Lista, tabla, mapa y espectro parten del mismo resultado de [useListaContactos](resources/js/hooks/useListaContactos.js) (búsqueda instantánea, filtros combinables y orden; lógica en `Helpers/filtrosContactos.js`). `useFilters` conserva los filtros antiguos solo para el móvil. La portada se oculta en vez de desmontarse para no repetir la carga facturable de Google Maps. Atajos en `useAtajosContactos`.
- **Escuchas en la ficha**: [Escuchas](resources/js/Components/Escuchas/Escuchas.jsx) + `useEscuchas`. Al registrar se actualiza el resumen en las listas, pero no `contactoActivo`: cambiarlo reinicia el formulario y se pierde lo no guardado.
- Los diálogos del menú (novedades, exportar, actividad) están en [DialogosApp](resources/js/Components/Dialogo/DialogosApp.jsx) y se abren con `setDialogo` del contexto; dentro del menú se cerrarían con él.
- Las pantallas de acceso usan [Acceso](resources/js/Components/Acceso/Acceso.jsx). En grafito el formulario va dentro de la emisora CSS ([Radio](resources/js/Components/Radio/Radio.jsx)), que se conserva a propósito; `Walkie.jsx` ya no se usa.
- Los modales a pantalla completa usan [Dialogo](resources/js/Components/Dialogo/Dialogo.jsx) (`@floating-ui/react`) y los botones de formulario [Boton](resources/js/Components/Boton/Boton.jsx); sustituyen a `@material-tailwind/react`, incompatible con React 19.

- Alias `@/` → `resources/js/` (definido por triplicado en `jsconfig.json`, `babel.config.cjs` y resuelto por Vite).
- **Una sola página Inertia real**: casi todo cuelga de `Pages/Inicio.jsx` → `AppProvider` → `AppMain` → [Vistas.jsx](resources/js/Pages/Vistas.jsx). La navegación interna es un **router manual por estado**: `vista` en el contexto es un string (`"main"`, `"movil"`, `"crear_contacto"`, `"mensajes"`, `"admin_users"`, …) y `Vistas.jsx` renderiza condicionalmente. Añadir pantalla = añadir un caso ahí, no una ruta Inertia nueva.
- **Estado global**: `AppContext` ([AppProvider.jsx](resources/js/Components/AppProvider/AppProvider.jsx)) guarda `contactos`, `busqueda`, `selects`, `userDB`, `isAdmin`, `vista`, `modoOscuro` y `isSmallScreen`. Las props que llegan de Inertia se vuelcan al contexto en `AppMain`.
- **Responsive por rama de componente**, no solo por CSS: `isSmallScreen` (`max-width: 1000px`) decide entre `MainPage` y `MovilPage`, y se pasa hacia abajo a muchos componentes.
- La lógica se extrae a hooks (`resources/js/hooks/use*.js`) y helpers (`resources/js/Helpers`, `Components/*/Helpers`), dejando el JSX lo más declarativo posible; los tests Jest existentes cubren helpers, no componentes.
- Config sensible por `import.meta.env` (`VITE_PUSHER_APP_KEY`, `VITE_GOOGLE_MAPS_API_KEY`); no hardcodear claves — ver [realtime.js](resources/js/Helpers/realtime.js) y `googleMapsLoader.js`.
- El dev server de Vite está fijado a `127.0.0.1:5173` con CORS abierto a `*.frecuencias.test` porque la app se sirve desde Laragon en otro origen ([vite.config.js](vite.config.js)).

### Despliegue

En servidor propio: `yarn deploy` (`git pull && vite build`) y, si cambian las dependencias o el esquema, `composer install` y `php artisan migrate --force`. La configuración sale del `.env` del servidor.

## Deuda técnica conocida

- `EditarContacto.jsx` (~940 líneas) y `NuevoContacto.jsx` (~783) duplican lógica con `handleContacts.js`; falta extraer un `useContactoForm` común.
- Quedan errores de ESLint por limpiar; faltan Prettier y PropTypes; no hay PHPStan/Larastan.
- `config/cors.php` usa `APP_URL`/`FRONTEND_URL`: hay que poblar `FRONTEND_URL` y `GOOGLE_MAPS_API_KEY`/`VITE_GOOGLE_MAPS_API_KEY` en el `.env` real.
