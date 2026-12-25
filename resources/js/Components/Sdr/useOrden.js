import { useState } from "react";

/** Ejecuta una orden cada vez y guarda el mensaje si falla. */
export const useOrden = () => {
    const [ocupado, setOcupado] = useState(false);
    const [fallo, setFallo] = useState(null);

    const ejecutar = async (accion) => {
        if (ocupado) return;
        setOcupado(true);
        setFallo(null);
        try {
            await accion();
        } catch (e) {
            setFallo(e.message);
        } finally {
            setOcupado(false);
        }
    };

    return { ocupado, fallo, ejecutar };
};
