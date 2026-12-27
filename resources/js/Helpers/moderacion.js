/** Motivos de denuncia: copia de App\Enums\MotivoDenuncia. */
export const MOTIVOS = [
    ["spam", "Correo basura o engaño"],
    ["acoso", "Acoso o amenazas"],
    ["odio", "Odio o discriminación"],
    ["sexual", "Contenido sexual o violento"],
    ["menores", "Pone en peligro a menores"],
    ["privacidad", "Publica datos privados"],
    ["ilegal", "Otra actividad ilegal"],
    ["otro", "Otro motivo"],
];

const TIPOS = {
    comentario: "comentario",
    mensaje: "mensaje",
    contacto: "contacto",
    usuario: "usuario",
};

export const nombreMotivo = (motivo) =>
    MOTIVOS.find(([id]) => id === motivo)?.[1] ?? motivo;

export const nombreTipo = (tipo) => TIPOS[tipo] ?? tipo;

/** Quita de una lista de contactos los de un usuario. */
export const sinUsuario = (contactos, id) =>
    Array.isArray(contactos)
        ? contactos.filter((c) => c.user_id !== id)
        : contactos;

/** Quita la denuncia resuelta y las demás sobre lo mismo, como el servidor. */
export const sinResueltas = (denuncias, resuelta) =>
    denuncias.filter(
        (d) =>
            d.tipo !== resuelta.tipo || d.elemento_id !== resuelta.elemento_id
    );
