import { useState } from "react";

const leer = (clave, inicial) => {
    try {
        return JSON.parse(localStorage.getItem(clave)) ?? inicial;
    } catch {
        return inicial;
    }
};

/** Estado recordado en este navegador. */
export const usePreferencia = (clave, inicial) => {
    const [valor, setValor] = useState(() => leer(clave, inicial));

    const cambiar = (nuevo) => {
        localStorage.setItem(clave, JSON.stringify(nuevo));
        setValor(nuevo);
    };

    return [valor, cambiar];
};
