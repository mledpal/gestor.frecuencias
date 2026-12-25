import { useContext } from "react";
import { AppContext } from "../AppProvider";

const OPCIONES = [
    ["actividad", "fa-fire", "Actividad"],
    ["exportar", "fa-file-export", "Exportar"],
    ["sdr", "fa-tower-broadcast", "SDR#"],
    ["novedades", "fa-bullhorn", "Novedades"],
];

/** Opciones que abren un diálogo de DialogosApp. */
export const OpcionesMenu = ({ setVisible }) => {
    const { setDialogo } = useContext(AppContext);

    return OPCIONES.map(([dialogo, icono, texto]) => (
        <li key={dialogo}>
            <button
                type="button"
                className="p-2 w-full flex flex-row items-center justify-between cursor-pointer rounded-xl hover:bg-colorbg300 hover:drop-shadow-xs"
                onClick={() => {
                    setVisible(null);
                    setDialogo(dialogo);
                }}
            >
                <i className={`fa-solid ${icono}`} aria-hidden="true"></i>
                {texto}
            </button>
        </li>
    ));
};
