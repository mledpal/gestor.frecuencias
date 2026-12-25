import { useState } from "react";
import { Actividad } from "@/Components/Actividad/Actividad";
import { ResumenContactos } from "./ResumenContactos";
import { MapaContactos } from "./MapaContactos";
import { Espectro } from "./Espectro";

const PANELES = [
    ["espectro", "Espectro"],
    ["actividad", "Actividad"],
];

/** Centro de la pantalla de escritorio cuando no hay ningún contacto abierto. */
export const Portada = ({ lista, abrirContacto, nuevoContacto, visible }) => {
    const [panel, setPanel] = useState("espectro");

    if (lista.cargando) return null;

    if (!lista.todos.length) {
        return (
            <div className="h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
                <h2 className="text-xl font-bold">
                    Aquí verás tus escuchas en el mapa y en el espectro
                </h2>
                <p className="text-sm text-rotulo">
                    Añade un contacto con su frecuencia y su ubicación para
                    empezar.
                </p>
                <button
                    type="button"
                    className="accion h-11 px-5 rounded-md font-semibold"
                    onClick={nuevoContacto}
                >
                    Añadir contacto
                </button>
            </div>
        );
    }

    return (
        <div className="h-full p-3 flex flex-col gap-3">
            <ResumenContactos lista={lista} />
            <MapaContactos
                contactos={lista.visibles}
                abrirContacto={abrirContacto}
                visible={visible}
            />
            <div className="shrink-0">
                <div
                    role="group"
                    aria-label="Panel inferior"
                    className="mb-2 flex gap-1"
                >
                    {PANELES.map(([clave, texto]) => (
                        <button
                            key={clave}
                            type="button"
                            aria-pressed={panel === clave}
                            className={`h-8 px-3 rounded-md border text-sm font-semibold ${
                                panel === clave
                                    ? "tecla border-enlace text-enlace"
                                    : "border-transparent text-rotulo hover:border-escborde hover:text-texto"
                            }`}
                            onClick={() => setPanel(clave)}
                        >
                            {texto}
                        </button>
                    ))}
                </div>
                {/* El espectro se oculta para conservar su zoom. */}
                <div className={panel === "espectro" ? "" : "hidden"}>
                    <Espectro
                        todos={lista.todos}
                        contactos={lista.visibles}
                        abrirContacto={abrirContacto}
                        verFrecuencia={lista.setTexto}
                    />
                </div>
                {panel === "actividad" && visible && <Actividad />}
            </div>
        </div>
    );
};
