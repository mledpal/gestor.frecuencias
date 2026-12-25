# Plugin de Radioescucha para SDR#

Conecta SDR# con la web abierta en el mismo ordenador: sintoniza los contactos, muestra lo que suena,
apunta escuchas cuando hay señal y escanea los contactos elegidos. Probado con SDR# 1919 (.NET 7).

## Instalar

1. Extrae de tu SDR# las bibliotecas para compilar: `python .sdr/extraer_refs.py D:/SDR/SDRSharp/SDRSharp.exe`.
   Quedan en `.sdr/refs`, que no se sube a git: son de Airspy y su licencia no permite redistribuirlas.
   Las del kit oficial actual son para versiones de SDR# con .NET 10 y no sirven para la 1919.
2. Cierra SDR# y ejecuta `pwsh .sdr\instalar.ps1 -SdrSharp D:\SDR\SDRSharp`.
3. En SDR#, abre Plugins → Radioescucha y copia la clave.
4. En la web, menú → SDR#, pega la clave y pulsa Conectar. Si el navegador pide permiso para acceder a
   aplicaciones de este equipo, acéptalo.

Para quitarlo, borra la carpeta `Plugins\Radioescucha` de SDR#.

## Cómo funciona

- `ServidorLocal`: HTTP en `http://localhost:8173`, solo para este ordenador y con la clave en
  `Authorization: Bearer`. Cualquier web puede llamar a localhost; la clave es lo que lo impide.
- `Medidor`: señal sobre el ruido a partir de la IQ. No se usa `VisualSNR` de SDR#: tarda segundos en bajar.
- `Vigilante`: decide qué se ha oído y qué canal toca escanear. No depende de SDR# y está cubierto por tests.
- `RadioescuchaPlugin`: une lo anterior con SDR#. Sus controles solo se tocan desde el hilo de la ventana.

| Petición | Cuerpo |
|---|---|
| `GET /estado` | |
| `POST /sintonizar` | `{frecuencia, modo}` en hercios y con los modos de SDR#; arranca el receptor |
| `POST /vigilar` | contactos y ajustes; `revision` permite a la web saber si están al día |
| `POST /escaner` | `{activo}` o `{activo: true, saltar: true}` |
| `POST /detecciones/retirar` | `{uuids}` ya guardadas o descartadas |

Las detecciones (máximo 500) esperan en memoria a que la web las recoja: se pierden si SDR# se cierra antes.
Quien las guarda en el servidor es la web, con su sesión; el plugin no conoce la cuenta ni sale a internet.

## Tests

```bash
dotnet test .sdr/Pruebas
```
