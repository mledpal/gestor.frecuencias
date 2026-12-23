/** Tramos que se rotulan en el espectro, en MHz (asignaciones en España). */
export const BANDAS = [
    { nombre: "HF", desde: 3, hasta: 30 },
    { nombre: "6 m", desde: 50, hasta: 52 },
    { nombre: "FM", desde: 87.5, hasta: 108 },
    { nombre: "Aérea", desde: 108, hasta: 137 },
    { nombre: "2 m", desde: 144, hasta: 146 },
    { nombre: "VHF", desde: 146, hasta: 174 },
    { nombre: "70 cm", desde: 430, hasta: 440 },
    { nombre: "UHF", desde: 440, hasta: 470 },
];

const ANCHO_MINIMO = 0.1;

export const mhzDe = (contacto) => Number(contacto.frecuencia?.frecuencia);

const conMargen = (desde, hasta, proporcion = 0.04) => {
    const margen = Math.max((hasta - desde) * proporcion, ANCHO_MINIMO / 2);

    return { desde: Math.max(0, desde - margen), hasta: hasta + margen };
};

/** Tramo que abarca todos los contactos, o null si no hay ninguno. */
export const rangoDeContactos = (contactos) => {
    const mhz = contactos.map(mhzDe).filter((f) => f > 0);

    return mhz.length
        ? conMargen(
              mhz.reduce((a, b) => Math.min(a, b)),
              mhz.reduce((a, b) => Math.max(a, b))
          )
        : null;
};

export const rangoDeBanda = ({ desde, hasta }) => conMargen(desde, hasta);

/** El límite superior es abierto: cada frecuencia cae en una sola banda. */
export const bandasConContactos = (contactos) =>
    BANDAS.filter(({ desde, hasta }) =>
        contactos.some((c) => mhzDe(c) >= desde && mhzDe(c) < hasta)
    );

/** Desplaza o recorta un tramo para que no se salga de los límites. */
export const encajarRango = ({ desde, hasta }, limites) => {
    const ancho = Math.max(hasta - desde, ANCHO_MINIMO);

    if (ancho >= limites.hasta - limites.desde) return limites;

    const inicio = Math.min(
        Math.max(desde, limites.desde),
        limites.hasta - ancho
    );

    return { desde: inicio, hasta: inicio + ancho };
};

/** Amplía (factor < 1) o aleja dejando fijo el punto `ancla`, de 0 a 1. */
export const zoomRango = ({ desde, hasta }, factor, ancla, limites) => {
    const ancho = Math.max((hasta - desde) * factor, ANCHO_MINIMO);
    const fijo = desde + (hasta - desde) * ancla;

    return encajarRango(
        { desde: fijo - ancho * ancla, hasta: fijo + ancho * (1 - ancla) },
        limites
    );
};

/**
 * Junta en una sola señal los contactos que, al ancho actual, quedarían
 * pegados. `posicion` va de 0 a 1 dentro del tramo.
 */
export const agruparSenales = (contactos, { desde, hasta }, ancho, px = 9) => {
    const mhzPorPx = (hasta - desde) / ancho;
    const senales = [];

    contactos
        .map((contacto) => ({ contacto, mhz: mhzDe(contacto) }))
        .filter(({ mhz }) => mhz >= desde && mhz <= hasta)
        .sort((a, b) => a.mhz - b.mhz)
        .forEach(({ contacto, mhz }) => {
            const ultima = senales.at(-1);

            if (ultima && mhz - ultima.desde < px * mhzPorPx) {
                ultima.hasta = mhz;
                ultima.contactos.push(contacto);
            } else {
                senales.push({ desde: mhz, hasta: mhz, contactos: [contacto] });
            }
        });

    return senales.map((s) => ({
        ...s,
        posicion: ((s.desde + s.hasta) / 2 - desde) / (hasta - desde),
    }));
};

/** Marcas del eje en pasos de 1, 2 o 5, separadas al menos `px` píxeles. */
export const marcasEje = ({ desde, hasta }, ancho, px = 90) => {
    const minimo = ((hasta - desde) / ancho) * px;
    const potencia = 10 ** Math.floor(Math.log10(minimo));
    const paso = [1, 2, 5, 10].find((n) => n * potencia >= minimo) * potencia;
    const decimales = Math.max(0, -Math.floor(Math.log10(paso) + 1e-9));
    const primera = Math.ceil(desde / paso);
    const ultima = Math.floor(hasta / paso);

    return Array.from({ length: Math.max(0, ultima - primera + 1) }, (_, i) => {
        const mhz = (primera + i) * paso;

        return {
            etiqueta: mhz.toFixed(decimales),
            posicion: (mhz - desde) / (hasta - desde),
        };
    });
};
