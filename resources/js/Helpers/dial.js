// Tramo visible del dial, en MHz, y separación entre marcas en décimas.
const TRAMO = 2;
const MARCAS_MAYORES_CADA = 5;

/** Posición de una frecuencia en el dial: 0 es el borde izquierdo y 1 el derecho. */
export const posicionDial = (mhz, centro) => (mhz - centro) / TRAMO + 0.5;

/**
 * Marcas del dial cada 0,1 MHz alrededor de la frecuencia central; las
 * mayores van cada 0,5 MHz. Se cuenta en décimas enteras para no arrastrar
 * errores de coma flotante.
 */
export const marcasDial = (centro) => {
    const base = centro ?? 0;
    const primera = Math.ceil((base - TRAMO / 2) * 10);
    const ultima = Math.floor((base + TRAMO / 2) * 10);

    return Array.from({ length: ultima - primera + 1 }, (_, i) => {
        const decimas = primera + i;

        return {
            mhz: decimas / 10,
            posicion: posicionDial(decimas / 10, base),
            mayor: decimas % MARCAS_MAYORES_CADA === 0,
        };
    }).filter(({ mhz }) => centro === null || mhz >= 0);
};
