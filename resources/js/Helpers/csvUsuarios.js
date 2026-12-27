import { formatearEscucha } from "./escuchas";

const COLUMNAS = {
    Usuario: (u) => u.username,
    Nombre: (u) => u.nombre,
    Apellidos: (u) => u.apellidos,
    Indicativo: (u) => u.indicativo,
    Correo: (u) => u.email,
    Localidad: (u) => u.localizacion?.localidad,
    Provincia: (u) => u.localizacion?.provincia,
    Contactos: (u) => u.contactos_count,
    Registro: (u) => formatearEscucha(u.created_at),
    "Última conexión": (u) => formatearEscucha(u.conectado_en),
    IP: (u) => u.ip,
    Administrador: (u) => (u.isAdmin ? "Sí" : "No"),
    "Dos pasos": (u) => (u.dosPasos ? "Sí" : "No"),
    "Denuncias pendientes": (u) => u.denuncias_pendientes_count,
    "Avisado por inactividad": (u) => formatearEscucha(u.aviso_inactividad_en),
};

const celda = (valor) => {
    let texto = String(valor ?? "");
    // Una hoja de cálculo ejecutaría como fórmula un nombre que empiece así.
    if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;

    return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
};

/** Con punto y coma y BOM, que es como lo abre bien Excel en español. */
export const csvUsuarios = (usuarios) =>
    "\uFEFF" +
    [
        Object.keys(COLUMNAS),
        ...usuarios.map((u) => Object.values(COLUMNAS).map((valor) => valor(u))),
    ]
        .map((fila) => fila.map(celda).join(";") + "\r\n")
        .join("");

export const descargarUsuarios = (usuarios) => {
    const url = URL.createObjectURL(
        new Blob([csvUsuarios(usuarios)], { type: "text/csv;charset=utf-8" })
    );
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `radioescucha-usuarios-${new Date().toISOString().slice(0, 10)}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
};
