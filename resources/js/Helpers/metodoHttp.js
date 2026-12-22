/**
 * El servidor web de producción responde 403 a PUT, PATCH y DELETE antes de
 * llegar a Laravel. Se envían como POST y el método real va en una cabecera
 * que Laravel reconoce, así que las rutas no cambian.
 */
export const CABECERA_METODO = "X-HTTP-Method-Override";

const METODOS_BLOQUEADOS = ["PUT", "PATCH", "DELETE"];

/** Convierte la configuración de una petición (Inertia o fetch) si hace falta. */
export const comoPost = (config) => {
    const metodo = config.method?.toUpperCase();

    if (!METODOS_BLOQUEADOS.includes(metodo)) return config;

    return {
        ...config,
        method: "post",
        headers: { ...config.headers, [CABECERA_METODO]: metodo },
    };
};
