import { useContext, useEffect, useRef } from "react";
import { Actividad } from "@/Components/Actividad/Actividad";
import { AppContext } from "@/Components/AppProvider";
import { Boton } from "@/Components/Boton/Boton";
import { Exportar } from "@/Components/Exportar/Exportar";
import { Novedades } from "@/Components/Novedades/Novedades";
import { PanelSdr } from "@/Components/Sdr/PanelSdr";
import { pedir } from "@/Helpers/escuchas";
import { Dialogo } from "./Dialogo";

/**
 * Diálogos que se abren desde el menú. Viven fuera de él porque el menú se
 * desmonta al pulsar en otra parte. El de novedades sale solo al entrar si el
 * usuario aún no ha visto las últimas.
 */
export const DialogosApp = ({ novedades }) => {
    const { dialogo, setDialogo } = useContext(AppContext);
    const pendientes = useRef(!!novedades?.pendientes);

    useEffect(() => {
        if (pendientes.current) setDialogo("novedades");
    }, [setDialogo]);

    const cerrar = () => {
        if (dialogo === "novedades" && pendientes.current) {
            pendientes.current = false;
            // Si falla, el cartel volverá a salir la próxima vez.
            pedir(route("novedades_vistas"), "POST").catch(() => {});
        }
        setDialogo(null);
    };

    return (
        <Dialogo
            open={dialogo !== null}
            handler={cerrar}
            aria-labelledby={`titulo_${dialogo}`}
            className="w-screen min-h-screen p-3 flex"
        >
            {dialogo === "novedades" && (
                <Novedades puntos={novedades?.puntos ?? []} cerrar={cerrar} />
            )}
            {dialogo === "exportar" && <Exportar cerrar={cerrar} />}
            {dialogo === "sdr" && <PanelSdr cerrar={cerrar} />}
            {dialogo === "actividad" && (
                <div className="m-auto w-full max-w-3xl p-4 rounded-lg border border-escborde bg-panel text-texto flex flex-col gap-4">
                    <h2 id="titulo_actividad" className="text-xl font-bold">
                        Actividad de tus contactos
                    </h2>
                    <Actividad />
                    <Boton
                        onClick={cerrar}
                        className="tecla h-10 px-4 self-end border border-escborde"
                    >
                        Cerrar
                    </Boton>
                </div>
            )}
        </Dialogo>
    );
};
