import { comoPost } from "./metodoHttp";

/** El servidor guarda la hora en UTC; aquí se pasa a la del dispositivo. */
const dosCifras = (n) => String(n).padStart(2, "0");

const partes = (fecha) => ({
    anio: fecha.getFullYear(),
    mes: dosCifras(fecha.getMonth() + 1),
    dia: dosCifras(fecha.getDate()),
    hora: dosCifras(fecha.getHours()),
    minuto: dosCifras(fecha.getMinutes()),
});

/** "25/12/2026 10:32". Vacío si no hay fecha. */
export const formatearEscucha = (iso) => {
    if (!iso) return "";
    const { anio, mes, dia, hora, minuto } = partes(new Date(iso));

    return `${dia}/${mes}/${anio} ${hora}:${minuto}`;
};

/** Valor de un campo datetime-local. */
export const aCampoFecha = (fecha) => {
    const { anio, mes, dia, hora, minuto } = partes(new Date(fecha));

    return `${anio}-${mes}-${dia}T${hora}:${minuto}`;
};

/** Hora local de un campo datetime-local a ISO en UTC, como pide la API. */
export const deCampoFecha = (valor) => new Date(valor).toISOString();

/** Total y última escucha a partir de la primera página del historial. */
export const resumenDe = ({ data, meta }) => ({
    total_escuchas: meta.total,
    ultima_escucha: data[0]?.oida_en ?? null,
});

/** Cambia el resumen de un contacto; si no está, devuelve la misma lista. */
export const conResumen = (contactos, id, resumen) =>
    contactos?.some((c) => c.id === id)
        ? contactos.map((c) => (c.id === id ? { ...c, ...resumen } : c))
        : contactos;

/** Añade la página siguiente sin repetir las que ya estaban. */
export const unirPaginas = (anteriores, nuevas) => {
    const vistas = new Set(anteriores.map((e) => e.id));

    return [...anteriores, ...nuevas.filter((e) => !vistas.has(e.id))];
};

/**
 * Petición JSON al servidor. Si falla, lanza un Error con un mensaje para
 * mostrar, el código HTTP en `estado` y, en los 422, los errores de cada campo
 * en `campos`.
 */
export const pedir = async (url, method = "GET", datos) => {
    let respuesta;

    try {
        respuesta = await fetch(
            url,
            comoPost({
                method,
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN":
                        document
                            .getElementById("meta_token")
                            ?.getAttribute("content") ?? "",
                },
                body: datos && JSON.stringify(datos),
            })
        );
    } catch {
        throw new Error("No se pudo conectar con el servidor");
    }

    const cuerpo =
        respuesta.status === 204
            ? null
            : await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        const campos = Object.fromEntries(
            Object.entries(cuerpo?.errors ?? {}).map(([k, v]) => [k, v[0]])
        );
        const error = new Error(
            Object.values(campos)[0] ??
                (respuesta.status === 419 || respuesta.status === 401
                    ? "La sesión ha caducado: recarga la página"
                    : "No se pudo completar la operación")
        );
        error.campos = campos;
        error.estado = respuesta.status;
        throw error;
    }

    return { estado: respuesta.status, cuerpo };
};
