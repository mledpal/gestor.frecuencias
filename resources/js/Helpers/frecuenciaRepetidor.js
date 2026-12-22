/**
 * Frecuencia de entrada del repetidor (frecuencia ± offset) con 4 decimales,
 * o cadena vacía si algún dato no es numérico. El offset es texto libre
 * escrito por usuarios: nunca debe evaluarse como código.
 */
export const frecuenciaRepetidor = ({ frecuencia, repetidor }) => {
    const base = Number(frecuencia?.frecuencia);
    const offset = Number(repetidor?.offset || NaN);
    const total = repetidor?.direccion === "-" ? base - offset : base + offset;

    return Number.isFinite(total) ? total.toFixed(4) : "";
};
