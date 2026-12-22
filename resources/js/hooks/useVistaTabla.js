import { useState } from "react";

const CLAVE = "contactosEnTabla";

/** Preferencia de ver los contactos en tabla, recordada en este navegador. */
export const useVistaTabla = () => {
    const [enTabla, setEnTabla] = useState(
        () => localStorage.getItem(CLAVE) === "1"
    );

    const cambiar = (valor) => {
        localStorage.setItem(CLAVE, valor ? "1" : "0");
        setEnTabla(valor);
    };

    return [enTabla, cambiar];
};
