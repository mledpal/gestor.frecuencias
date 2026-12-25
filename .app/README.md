# Radioescucha · App Android

App nativa (Kotlin + Jetpack Compose + Material 3) del Gestor de Frecuencias
[radioescucha.es](https://radioescucha.es). Consume la API REST `/api/v1` del
backend Laravel (carpeta madre, `routes/api.php`) con tokens de Sanctum.

## Abrir y ejecutar

1. Android Studio → **Open** → esta carpeta (`.app`).
2. Copia `local.properties.example` a `local.properties` y rellena las claves
   (Maps y Pusher son opcionales: sin ellas el mapa muestra un aviso y no hay tiempo real).
3. Arranca el backend accesible desde el emulador:
   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```
4. Ejecuta la configuración `app` (variante `debug`, apunta a `http://10.0.2.2:8000/`).

Desde la línea de comandos:

```bash
./gradlew assembleDebug        # APK en app/build/outputs/apk/debug
./gradlew testDebugUnitTest    # tests unitarios (formatos, filtros, formulario, sin conexión, locator)
./gradlew assembleRelease      # requiere configurar la firma
```

Requisitos: JDK 17+, Android SDK con la plataforma 37 (las librerías de 2026 la exigen;
Gradle la descarga sola si las licencias están aceptadas). `minSdk` 26.

## Estructura

```
app/src/main/java/radioescucha/ledemar/es/
  AppContainer.kt        Inyección de dependencias manual (OkHttp, Retrofit, repositorios)
  core/network           Modelos, ApiService (Retrofit), Resultado y manejo de errores
  core/datastore         Sesión (token Sanctum), tema y filtros en DataStore
  core/realtime          Pusher/Reverb con autorización Bearer (/api/broadcasting/auth)
  core/util              Colores Tailwind, formatos, filtros y orden, espectro, locator, conectividad
  data/                  Repositorios por dominio, copia local y cola de pendientes
  navigation/            NavHost type-safe + barra inferior
  ui/theme               Temas de la web (grafito, aluminio, acero): tokens de `Escaner` y tipografías
  ui/components          LCD, glifos, teclas, paneles, campos, selectores de catálogo...
  ui/feature/            auth · contactos · comentarios · buscar · mensajes · perfil · admin · mapa
```

Cada pantalla es un `@Composable` + `ViewModel` con `StateFlow`; los ViewModels
se crean con `appViewModel { ... }` a partir del `AppContainer`.

## Funcionalidades (paridad con la web)

- Login (con verificación en dos pasos si la cuenta la tiene), registro y recuperación de contraseña.
- Contactos: vistas de lista, mapa y espectro sobre el mismo resultado (búsqueda instantánea,
  totales, filtros combinables y orden), crear/editar/eliminar con frecuencia, banda, modo, calidad,
  localización (mapa y "mi ubicación"), repetidor y codificación (CTCSS/DCS).
- Búsqueda en tus contactos o en los públicos de la comunidad, y "Agregar a mis contactos".
- Historial de escuchas: «Lo acabo de oír» registra una con un toque (ubicación opcional, desactivada de inicio) y se puede deshacer.
- Mapa de calor de cuándo se oye cada contacto (día y hora), en su pestaña de escuchas.
- Locator Maidenhead del contacto y, desde la ubicación del perfil, distancia y rumbo.
- Cartel de novedades al entrar, una vez por versión (`config/novedades.php` en el servidor); se repite desde Perfil → Acerca de.
- Comentarios por frecuencia + localización, en tiempo real.
- Mensajería privada con envío optimista y tiempo real; búsqueda de usuarios.
- Perfil: datos, localización, foto (recorte 1:1 automático), contraseña, tema (compartido con la web), borrar cuenta.
- Administración: usuarios (promover/degradar, eliminar, mapa de sus frecuencias),
  tipos de contacto (con paleta de color) y tipos de codificación.

## Sin conexión

- Se ven los contactos de la última carga, con un aviso de su fecha.
- «Lo acabo de oír», añadir escuchas y crear contactos funcionan: quedan en una cola y se envían
  al recuperar la conexión con la app abierta, o al volver a abrirla. No hay envío con la app cerrada.
- El aviso de la lista muestra lo que falta por enviar. Lo que el servidor rechaza se conserva
  con su motivo hasta reintentarlo o descartarlo.
- Editar, borrar, comentarios y mensajes necesitan conexión.

Los datos están en `noBackupFilesDir/datos`, por usuario (`data/AlmacenLocal.kt`). Al cerrar sesión se
borra la copia de los contactos, pero no la cola: se envía cuando vuelve a entrar esa misma cuenta.

## Aspecto

Los colores y fuentes salen de `resources/css/temas.css`: si cambian allí, hay que cambiarlos
en `ui/theme/Tema.kt`. En las pantallas se usan `MaterialTheme.escaner` o `MaterialTheme.colorScheme`,
nunca colores fijos. El tema se guarda en la cuenta (`PUT /api/v1/perfil/tema`).

Las peticiones PUT, PATCH y DELETE viajan como POST con `X-HTTP-Method-Override`
(`core/network/MetodoHttp.kt`), porque el servidor de producción las rechaza.

Saira, Barlow e IBM Plex son fuentes con licencia OFL. Ethnocentric (el nombre de la app) se copia
de `public/`; revisa su licencia antes de publicar en Google Play.
