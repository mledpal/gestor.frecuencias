/** Valor inicial: sin nada marcado se ven todos los contactos. */
export const FILTROS_VACIOS = { estados: [], tipos: [] };

export const ORDEN_INICIAL = { campo: "nombre", descendente: false };

/**
 * Los estados van en grupos: dentro de un grupo se suman (públicos o
 * privados) y entre grupos se combinan (favoritos y además privados).
 */
export const GRUPOS_ESTADO = [
    [{ clave: "favorito", etiqueta: "Favoritos", cumple: (c) => !!c.favorito }],
    [
        {
            clave: "comprobado",
            etiqueta: "Comprobados",
            cumple: (c) => !!c.comprobado,
        },
        {
            clave: "nocomprobado",
            etiqueta: "Sin comprobar",
            cumple: (c) => !c.comprobado,
        },
    ],
    [
        { clave: "publico", etiqueta: "Públicos", cumple: (c) => !c.privado },
        { clave: "privado", etiqueta: "Privados", cumple: (c) => !!c.privado },
    ],
];

/** Campos por los que se puede ordenar, en el orden en que se ofrecen. */
export const CAMPOS_ORDEN = {
    nombre: "Nombre",
    frecuencia: "Frecuencia",
    fecha: "Fecha",
    escucha: "Última escucha",
    localidad: "Localidad",
    tipo: "Tipo",
    modo: "Modo",
};

const VALOR_ORDEN = {
    nombre: (c) => c.nombre,
    frecuencia: (c) => Number(c.frecuencia?.frecuencia),
    fecha: (c) => (c.fecha ? `${c.fecha} ${c.hora ?? ""}` : null),
    escucha: (c) => c.ultima_escucha,
    localidad: (c) => c.localizacion?.localidad,
    tipo: (c) => c.tipo?.nombre,
    modo: (c) => c.modo?.nombre,
};

/** Minúsculas, sin acentos y con punto decimal, para comparar textos. */
export const normalizarTexto = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/(\d),(?=\d)/g, "$1.");

export const alternar = (lista, valor) =>
    lista.includes(valor)
        ? lista.filter((v) => v !== valor)
        : [...lista, valor];

export const contarFiltros = ({ estados, tipos }) =>
    estados.length + tipos.length;

/** Todas las palabras del texto deben aparecer en algún dato del contacto. */
const coincideTexto = (contacto, palabras) => {
    if (!palabras.length) return true;

    const datos = normalizarTexto(
        [
            contacto.frecuencia?.frecuencia,
            contacto.nombre,
            contacto.localizacion?.localidad,
            contacto.localizacion?.provincia,
        ].join(" ")
    );

    return palabras.every((palabra) => datos.includes(palabra));
};

export const filtrarContactos = (contactos, filtros, texto = "") => {
    const palabras = normalizarTexto(texto).split(/\s+/).filter(Boolean);
    const grupos = GRUPOS_ESTADO.map((grupo) =>
        grupo.filter(({ clave }) => filtros.estados.includes(clave))
    ).filter((grupo) => grupo.length);

    return contactos.filter(
        (c) =>
            grupos.every((grupo) => grupo.some(({ cumple }) => cumple(c))) &&
            (!filtros.tipos.length || filtros.tipos.includes(c.tipo_id)) &&
            coincideTexto(c, palabras)
    );
};

/** Copia ordenada por lo que dé `valor`; lo que no tenga el dato va al final. */
export const ordenarLista = (lista, valor, descendente) => {
    const signo = descendente ? -1 : 1;
    const vacio = (v) =>
        v === null || v === undefined || v === "" || Number.isNaN(v);

    return [...lista].sort((a, b) => {
        const [va, vb] = [valor(a), valor(b)];

        if (vacio(va) || vacio(vb)) return vacio(va) - vacio(vb);

        return (
            signo *
            (typeof va === "number"
                ? va - vb
                : va.localeCompare(vb, "es", { numeric: true }))
        );
    });
};

export const ordenarContactos = (contactos, { campo, descendente }) =>
    ordenarLista(
        contactos,
        VALOR_ORDEN[campo] ?? VALOR_ORDEN.nombre,
        descendente
    );

/** Tipos que aparecen en los contactos, sin repetir y por nombre. */
export const tiposPresentes = (contactos) =>
    [
        ...new Map(
            contactos.filter((c) => c.tipo).map((c) => [c.tipo.id, c.tipo])
        ).values(),
    ].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
