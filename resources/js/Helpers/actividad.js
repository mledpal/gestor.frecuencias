/** Escuchas por día y hora: celdas[lunes..domingo][0..23]. */
export const DIAS = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
    "Domingo",
];

export const NIVELES = 5;

export const maximo = (celdas) => Math.max(...celdas.flat());

/** Intensidad de una celda, de 0 (ninguna escucha) a NIVELES (la que más). */
export const nivel = (n, max) => (n ? Math.ceil((n / max) * NIVELES) : 0);

export const describirCelda = (dia, hora, n) => {
    const h = String(hora).padStart(2, "0");

    return `${DIAS[dia]}, ${h}:00–${h}:59 · ${n} ${
        n === 1 ? "escucha" : "escuchas"
    }`;
};

/**
 * La celda con más escuchas, o null si no destaca una sola: con un empate no
 * hay ninguna hora punta que señalar.
 */
export const horaPunta = (celdas) => {
    const max = maximo(celdas);
    const punta = celdas.flatMap((horas, dia) =>
        horas.flatMap((n, hora) => (n === max ? [{ dia, hora, n }] : []))
    );

    return max > 0 && punta.length === 1 ? punta[0] : null;
};
