import { useContext, useMemo, useState } from "react";
import { AppContext } from "@/Components/AppProvider";

export const useContactoCreate = () => {
    const { borrador, setBorrador } = useContext(AppContext);
    const [abierto, setAbierto] = useState(false);
    // Un borrador (frecuencia sintonizada en SDR#) abre el formulario solo.
    const open = abierto || borrador !== null;
    const handleOpen = () => {
        setAbierto(!open); // Cambia el valor de open a su opuesto
        setBorrador(null);
    };

    // Estable mientras está abierto: el formulario vuelve a empezar cada vez
    // que cambia el objeto y perdería lo escrito.
    const datosNuevos = useMemo(() => ({
        frecuencia: "",
        nombre: "",
        observaciones: "",
        comprobado: 0,
        privado: 0,
        frecuencia_id: -1,
        hora: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        }),
        fecha: new Date().toISOString().split("T")[0],
        tipo_id: 0,
        banda_id: -1,
        modo_id: -1,
        calidad: 0,
        offset: null,
        direccion: "=",
        codificacion_id: -1,
        dcs_id: -1,
        ctcss_id: -1,
        localizacion_id: -1,
        localidad: "",
        provincia: "",
        pais: "",
        gps: "",
        ...borrador,
        // eslint-disable-next-line react-hooks/exhaustive-deps -- cada apertura empieza de cero
    }), [open, borrador]);

    return {
        datosNuevos,
        handleOpen,
        open,
    };
};
