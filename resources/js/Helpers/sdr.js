/** Conexión con el plugin de SDR# (carpeta .sdr) y equivalencias de modos. */

export const PUERTO_SDR = 8173;

export const AJUSTES_SDR = {
    clave: "",
    puerto: PUERTO_SDR,
    registrar: false,
    // dB sobre el ruido, segundos de señal, minutos de silencio y segundos de
    // espera del escáner: ver Vigilante.cs.
    umbral: 12,
    segundos: 3,
    agrupar: 10,
    espera: 4,
    // "todos", "favoritos" o los ids elegidos.
    escanear: "favoritos",
};

/** Los modos digitales de voz solo se oyen como FM; los de sonido, en banda lateral. */
const MODOS_SDR = {
    AM: "AM",
    FM: "NFM",
    WFM: "WFM",
    LSB: "LSB",
    USB: "USB",
    CW: "CW",
    FSK: "USB",
    PSK: "USB",
    PSK31: "USB",
    RTTY: "USB",
    JT65: "USB",
    FT8: "USB",
    "Packet Radio": "NFM",
    APRS: "NFM",
    "D-STAR": "NFM",
    DMR: "NFM",
    P25: "NFM",
    C4FM: "NFM",
};

/** Modo de SDR# para un contacto, o null para dejar el que tenga puesto. */
export const modoSdr = (modo, mhz) => {
    if (MODOS_SDR[modo]) return MODOS_SDR[modo];
    if (modo === "SSTV") return mhz < 30 ? "USB" : "NFM";
    if (mhz >= 87.5 && mhz < 108) return "WFM";
    if (mhz >= 108 && mhz < 137) return "AM";

    return null;
};

/** Nombre en el catálogo del modo de SDR#, o null si no tiene equivalente. */
export const modoContacto = (modo) =>
    modo === "NFM"
        ? "FM"
        : ["AM", "WFM", "LSB", "USB", "CW"].includes(modo)
          ? modo
          : null;

/**
 * Hercios de un contacto. La BD redondea a 4 decimales y la web a 3: si es un
 * canal de 6,25 kHz en FM (446.006 es 446.00625) se recupera el del canal.
 */
export const aHercios = (mhz, modo) => {
    const hz = Math.round(Number(mhz) * 1e6);
    if (!Number.isFinite(hz) || hz <= 0) return null;
    if (modo !== "NFM") return hz;

    const canal = Math.round(hz / 6250) * 6250;

    return Math.abs(canal - hz) < 510 ? canal : hz;
};

export const sintoniaDe = (contacto) => {
    const mhz = contacto?.frecuencia?.frecuencia;
    const modo = modoSdr(contacto?.modo?.nombre, Number(mhz));
    const frecuencia = aHercios(mhz, modo);

    return frecuencia && { frecuencia, modo };
};

/** Mismo criterio que `Vigilante.Tolerancia` en el plugin. */
export const toleranciaHz = (modo) =>
    modo === "WFM" ? 50000 : ["LSB", "USB", "CW"].includes(modo) ? 500 : 2000;

/** Contactos en la frecuencia sintonizada: los más cercanos dentro de la tolerancia. */
export const enFrecuencia = (contactos, hz, modo) => {
    const cerca = (contactos ?? [])
        .map((c) => [c, Math.abs((sintoniaDe(c)?.frecuencia ?? Infinity) - hz)])
        .filter(([, distancia]) => distancia <= toleranciaHz(modo));
    const minima = Math.min(...cerca.map(([, distancia]) => distancia));

    return cerca
        .filter(([, distancia]) => distancia === minima)
        .map(([contacto]) => contacto);
};

const seEscanea = (contacto, escanear) =>
    Array.isArray(escanear)
        ? escanear.includes(contacto.id)
        : escanear === "todos" || !!contacto.favorito;

/** Cambia si lo hace cualquier dato. No es criptográfica. */
const huella = (texto) => {
    let hash = 0;
    for (let i = 0; i < texto.length; i++)
        hash = (hash * 31 + texto.charCodeAt(i)) | 0;

    return `${texto.length}-${hash >>> 0}`;
};

/** Lo que debe vigilar el plugin, con la revisión que lo identifica. */
export const vigilancia = (contactos, ajustes, cuenta) => {
    const datos = {
        cuenta,
        registrar: ajustes.registrar,
        umbral: ajustes.umbral,
        segundos: ajustes.segundos,
        agrupar: ajustes.agrupar,
        espera: ajustes.espera,
        canales: contactos.flatMap((c) => {
            const sintonia = sintoniaDe(c);

            return sintonia
                ? [
                      {
                          id: c.id,
                          ...sintonia,
                          escanear: seEscanea(c, ajustes.escanear),
                      },
                  ]
                : [];
        }),
    };

    return { ...datos, revision: huella(JSON.stringify(datos)) };
};

/** Datos de la escucha que se guarda por una detección. */
export const escuchaDe = (deteccion) => ({
    uuid: deteccion.uuid,
    oida_en: deteccion.inicio,
    origen: "sdr",
    notas: `SDR#: señal de ${Math.round(deteccion.snr)} dB`,
});

/** Petición al plugin. Lanza un Error con un mensaje para mostrar. */
export const pedirSdr = async ({ puerto, clave }, ruta, datos) => {
    let respuesta;

    try {
        respuesta = await fetch(`http://localhost:${puerto}/${ruta}`, {
            method: datos ? "POST" : "GET",
            headers: {
                Authorization: `Bearer ${clave}`,
                ...(datos && { "Content-Type": "application/json" }),
            },
            body: datos && JSON.stringify(datos),
            signal: AbortSignal.timeout(10000),
        });
    } catch {
        throw new Error(
            "No se encuentra SDR#. Ábrelo en este ordenador con el plugin de Radioescucha y permite el acceso si el navegador lo pide."
        );
    }

    const cuerpo = await respuesta.json().catch(() => null);
    if (!respuesta.ok)
        throw new Error(cuerpo?.error ?? "SDR# no ha podido completar la orden");

    return cuerpo;
};
