import { useState } from "react";
import Swal from "sweetalert2";
import { Actividad } from "@/Components/Actividad/Actividad";
import { Boton } from "@/Components/Boton/Boton";
import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { Dialogo } from "@/Components/Dialogo/Dialogo";
import { formatearEscucha } from "@/Helpers/escuchas";
import { useEscuchas } from "@/hooks/useEscuchas";
import { FormularioEscucha } from "./FormularioEscucha";

/**
 * Historial de escuchas de la ficha. El dueño registra con un toque «Lo acabo
 * de oír»; los demás solo ven fecha y calidad. Usar con `key={contacto.id}`.
 */
export const Escuchas = ({ contactoId, esDueno, className = "" }) => {
    const {
        escuchas,
        total,
        hayMas,
        error,
        reciente,
        ocupado,
        version,
        oir,
        guardar,
        confirmar,
        borrar,
        cargarMas,
    } = useEscuchas(contactoId);

    // null: cerrado. { escucha } o {}: editar o añadir una.
    const [edicion, setEdicion] = useState(null);
    const cerrar = () => setEdicion(null);

    const confirmarBorrado = async (escucha) => {
        const { isConfirmed } = await Swal.fire({
            title: "¿Desea eliminar la escucha?",
            text: formatearEscucha(escucha.oida_en),
            icon: "question",
            showDenyButton: true,
            confirmButtonText: "Si",
            denyButtonText: "No",
        });
        if (isConfirmed) borrar(escucha.id);
    };

    return (
        <section aria-label="Escuchas" className={className}>
            <h3 className="w-full p-4 bg-chasis rounded-t-xl text-center text-sm desktop:text-xl font-bold">
                Escuchas{total > 0 && ` (${total})`}
            </h3>

            <div className="w-full p-4 flex flex-col gap-3 text-sm">
                {esDueno && (
                    // En la misma fila y, si no caben, uno por línea a todo el ancho.
                    <div className="flex flex-wrap gap-2">
                        <Boton
                            onClick={oir}
                            disabled={ocupado}
                            className="accion h-11 px-4 flex-auto"
                        >
                            <i
                                className="fa-solid fa-ear-listen mr-2"
                                aria-hidden="true"
                            ></i>
                            Lo acabo de oír
                        </Boton>
                        <Boton
                            onClick={() => setEdicion({})}
                            className="tecla h-11 px-4 flex-auto border border-escborde"
                        >
                            Añadir otra fecha
                        </Boton>
                    </div>
                )}

                <p role="status" className="empty:hidden">
                    {reciente && (
                        <>
                            {reciente.repetida
                                ? "Ya estaba registrada: "
                                : "Escucha registrada: "}
                            {formatearEscucha(reciente.escucha.oida_en)}.{" "}
                            {!reciente.repetida && (
                                <button
                                    type="button"
                                    className="enlace mr-3"
                                    disabled={ocupado}
                                    onClick={() => borrar(reciente.escucha.id)}
                                >
                                    Deshacer
                                </button>
                            )}
                            <button
                                type="button"
                                className="enlace"
                                onClick={() =>
                                    setEdicion({ escucha: reciente.escucha })
                                }
                            >
                                Añadir detalles
                            </button>
                        </>
                    )}
                </p>

                {error && (
                    <p role="alert" className="text-error">
                        {error}
                    </p>
                )}

                {!escuchas ? (
                    !error && <p className="text-rotulo">Cargando…</p>
                ) : !escuchas.length ? (
                    <p className="text-rotulo">Aún no hay escuchas.</p>
                ) : (
                    <ul className="max-h-80 overflow-y-auto border-t border-escborde">
                        {escuchas.map((e) => (
                            <li
                                key={e.id}
                                className="py-1 min-h-12 border-b border-escborde flex items-center gap-3"
                            >
                                <div className="grow min-w-0">
                                    <span className="flex flex-wrap items-center gap-x-3">
                                        <time
                                            dateTime={e.oida_en}
                                            className="font-lcd font-semibold tabular-nums"
                                        >
                                            {formatearEscucha(e.oida_en)}
                                        </time>
                                        {e.calidad > 0 && (
                                            <span className="text-rotulo">
                                                Calidad {e.calidad}/5
                                            </span>
                                        )}
                                        {e.gps && (
                                            <span
                                                className="glifo"
                                                data-encendido="true"
                                                title={e.gps}
                                            >
                                                GPS
                                            </span>
                                        )}
                                        {e.origen === "sdr" && (
                                            <span
                                                className="glifo"
                                                data-encendido="true"
                                                title="Detectada por SDR#, sin confirmar"
                                            >
                                                SDR
                                            </span>
                                        )}
                                    </span>
                                    {e.notas && (
                                        <p className="whitespace-pre-line wrap-break-word">
                                            {e.notas}
                                        </p>
                                    )}
                                </div>
                                {esDueno && (
                                    <span className="shrink-0 flex">
                                        {e.origen === "sdr" && (
                                            <BotonIcono
                                                icono="fa-check"
                                                titulo="Confirmar que era este contacto"
                                                disabled={ocupado}
                                                onClick={() => confirmar(e.id)}
                                            />
                                        )}
                                        <BotonIcono
                                            icono="fa-pen"
                                            titulo="Editar la escucha"
                                            onClick={() =>
                                                setEdicion({ escucha: e })
                                            }
                                        />
                                        <BotonIcono
                                            icono="fa-trash"
                                            titulo="Eliminar la escucha"
                                            disabled={ocupado}
                                            onClick={() => confirmarBorrado(e)}
                                        />
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}

                {hayMas && (
                    <button
                        type="button"
                        className="enlace self-center p-2"
                        disabled={ocupado}
                        onClick={cargarMas}
                    >
                        Ver más antiguas
                    </button>
                )}

                {total > 0 && (
                    <div className="mt-2 flex flex-col gap-2">
                        <h4 className="font-semibold">Cuándo se oye</h4>
                        <Actividad contactoId={contactoId} version={version} />
                    </div>
                )}
            </div>

            <Dialogo
                open={edicion !== null}
                handler={cerrar}
                aria-labelledby="titulo_escucha"
                className="w-screen min-h-screen p-3 flex"
            >
                {edicion && (
                    <FormularioEscucha
                        escucha={edicion.escucha}
                        guardar={guardar}
                        cerrar={cerrar}
                    />
                )}
            </Dialogo>
        </section>
    );
};
