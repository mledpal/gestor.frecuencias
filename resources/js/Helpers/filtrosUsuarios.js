import { normalizarTexto, ordenarLista } from "./filtrosContactos";

// Copiado en la app Android: core/util/FiltrosUsuarios.kt.

export const ORDEN_USUARIOS = { campo: "conexion", descendente: true };

const DIA = 24 * 60 * 60 * 1000;

/** Días que tiene un usuario avisado para volver (InactividadService). */
export const DIAS_PLAZO = 30;

/** Conectado en los últimos `dias`; con 0, desde las doce de esta noche. */
const activo = (dias) => (u, ahora) =>
    !!u.conectado_en &&
    new Date(u.conectado_en).getTime() >=
        (dias ? ahora.getTime() - dias * DIA : new Date(ahora).setHours(0, 0, 0, 0));

const inactivo = (dias) => (u, ahora) => !activo(dias)(u, ahora);

const registradoEsteMes = (u, ahora) =>
    !!u.created_at &&
    new Date(u.created_at) >=
        new Date(ahora.getFullYear(), ahora.getMonth(), 1);

/** Avisado y sin volver en plazo: al volver, el servidor borra el aviso. */
const plazoVencido = (u, ahora) =>
    !!u.aviso_inactividad_en &&
    ahora - new Date(u.aviso_inactividad_en) >= DIAS_PLAZO * DIA;

/** A quién se puede avisar por correo de que su cuenta está sin uso. */
export const sePuedeAvisar = (u, ahora = new Date()) =>
    !u.isAdmin &&
    !u.isRoot &&
    !u.aviso_inactividad_en &&
    inactivo(90)(u, ahora);

/** Dentro de un grupo se suman y entre grupos se combinan. */
export const GRUPOS_USUARIO = [
    [
        { clave: "hoy", etiqueta: "Activos hoy", cumple: activo(0) },
        { clave: "semana", etiqueta: "Últimos 7 días", cumple: activo(7) },
        { clave: "mes", etiqueta: "Últimos 30 días", cumple: activo(30) },
        {
            clave: "inactivo3m",
            etiqueta: "Inactivos más de 3 meses",
            cumple: inactivo(90),
        },
        {
            clave: "inactivo1a",
            etiqueta: "Inactivos más de 1 año",
            cumple: inactivo(365),
        },
    ],
    [
        {
            clave: "altasMes",
            etiqueta: "Altas de este mes",
            cumple: registradoEsteMes,
        },
    ],
    [
        {
            clave: "conContactos",
            etiqueta: "Con contactos",
            cumple: (u) => u.contactos_count > 0,
        },
        {
            clave: "sinContactos",
            etiqueta: "Sin contactos",
            cumple: (u) => !u.contactos_count,
        },
    ],
    [
        {
            clave: "conDosPasos",
            etiqueta: "Con dos pasos",
            cumple: (u) => !!u.dosPasos,
        },
        {
            clave: "sinDosPasos",
            etiqueta: "Sin dos pasos",
            cumple: (u) => !u.dosPasos,
        },
    ],
    [
        {
            clave: "denuncias",
            etiqueta: "Con denuncias pendientes",
            cumple: (u) => u.denuncias_pendientes_count > 0,
        },
    ],
    [
        {
            clave: "avisados",
            etiqueta: "Avisados",
            cumple: (u) => !!u.aviso_inactividad_en,
        },
        {
            clave: "plazoVencido",
            etiqueta: "Plazo vencido",
            cumple: plazoVencido,
        },
    ],
];

/** Campos por los que se puede ordenar, en el orden en que se ofrecen. */
export const CAMPOS_USUARIO = {
    conexion: "Última conexión",
    nombre: "Usuario",
    registro: "Registro",
    contactos: "Contactos",
    localidad: "Localidad",
};

const VALOR_ORDEN = {
    conexion: (u) => u.conectado_en,
    nombre: (u) => u.username,
    registro: (u) => u.created_at,
    contactos: (u) => u.contactos_count,
    localidad: (u) => u.localizacion?.localidad,
};

/** Las fechas y los totales interesan de mayor a menor. */
export const empiezaDescendente = (campo) =>
    ["conexion", "registro", "contactos"].includes(campo);

export const filtrarUsuarios = (
    usuarios,
    claves,
    texto = "",
    ahora = new Date()
) => {
    const palabras = normalizarTexto(texto).split(/\s+/).filter(Boolean);
    const grupos = GRUPOS_USUARIO.map((grupo) =>
        grupo.filter(({ clave }) => claves.includes(clave))
    ).filter((grupo) => grupo.length);

    return usuarios.filter((u) => {
        const datos = normalizarTexto(
            [
                u.username,
                u.nombre,
                u.apellidos,
                u.indicativo,
                u.email,
                u.ip,
                u.localizacion?.localidad,
                u.localizacion?.provincia,
            ].join(" ")
        );

        return (
            grupos.every((grupo) =>
                grupo.some(({ cumple }) => cumple(u, ahora))
            ) && palabras.every((palabra) => datos.includes(palabra))
        );
    });
};

/** Cuántos usuarios cumplen cada filtro de `claves`. */
export const contarPorFiltro = (usuarios, claves, ahora = new Date()) =>
    Object.fromEntries(
        claves.map((clave) => [
            clave,
            filtrarUsuarios(usuarios, [clave], "", ahora).length,
        ])
    );

export const ordenarUsuarios = (usuarios, { campo, descendente }) =>
    ordenarLista(
        usuarios,
        VALOR_ORDEN[campo] ?? VALOR_ORDEN.conexion,
        descendente
    );
