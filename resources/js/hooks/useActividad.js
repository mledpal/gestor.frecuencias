import { useEffect, useState } from "react";
import { pedir } from "@/Helpers/escuchas";

/**
 * Escuchas por día y hora de un contacto, o de todos los del usuario sin
 * `contactoId`. Al cambiar `version` se vuelven a pedir.
 */
export const useActividad = (contactoId, version = 0) => {
    const [actividad, setActividad] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let vigente = true;
        const { timeZone: zona } = Intl.DateTimeFormat().resolvedOptions();

        pedir(
            contactoId
                ? route("contacto_actividad", { contacto: contactoId, zona })
                : route("actividad", { zona })
        )
            .then(({ cuerpo }) => {
                if (!vigente) return;
                setActividad(cuerpo);
                setError(null);
            })
            .catch((e) => vigente && setError(e.message));

        return () => {
            vigente = false;
        };
    }, [contactoId, version]);

    return { actividad, error };
};
