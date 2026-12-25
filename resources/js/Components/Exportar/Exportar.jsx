import { useEffect, useState } from "react";
import { Boton } from "@/Components/Boton/Boton";
import { pedir } from "@/Helpers/escuchas";

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

const Opcion = ({ titulo, texto, detalle, formato, vacio }) => (
    <section className="p-4 rounded-md border border-escborde flex flex-col gap-2">
        <h3 className="font-semibold">{titulo}</h3>
        <p className="text-sm text-rotulo">{texto}</p>
        <p className="text-sm">{detalle}</p>
        {!vacio && (
            <a
                href={route("exportar", { formato })}
                className="accion h-10 px-4 self-start rounded-lg text-xs font-bold uppercase flex items-center"
            >
                <i className="fa-solid fa-download mr-2" aria-hidden="true"></i>
                Descargar {titulo}
            </a>
        )}
    </section>
);

/** Descarga de los contactos propios para otros programas. */
export const Exportar = ({ cerrar }) => {
    const [resumen, setResumen] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        pedir(route("exportar_resumen"))
            .then(({ cuerpo }) => setResumen(cuerpo))
            .catch((e) => setError(e.message));
    }, []);

    const sinIndicativo = resumen
        ? resumen.contactos - resumen.con_indicativo
        : 0;

    return (
        <div className="m-auto w-full max-w-lg p-6 rounded-lg border border-escborde bg-panel text-texto flex flex-col gap-4">
            <h2 id="titulo_exportar" className="text-xl font-bold">
                Exportar mis contactos
            </h2>

            {error && (
                <p role="alert" className="text-sm text-error">
                    {error}
                </p>
            )}
            {!resumen && !error && <p className="text-rotulo">Cargando…</p>}
            {resumen && (
                <>
                    <Opcion
                        titulo="CHIRP"
                        formato="chirp"
                        texto="Memorias para programar tu emisora, con desplazamiento, tono y modo. Revísalas en CHIRP antes de grabarlas."
                        detalle={plural(
                            resumen.contactos,
                            "contacto",
                            "contactos"
                        )}
                        vacio={!resumen.contactos}
                    />
                    <Opcion
                        titulo="ADIF"
                        formato="adif"
                        texto="Tus escuchas para programas de libro de guardia, marcadas como SWL. Incluye tus notas y el locator desde el que escuchaste."
                        detalle={
                            <>
                                {plural(
                                    resumen.registros_adif,
                                    "registro",
                                    "registros"
                                )}{" "}
                                de{" "}
                                {plural(
                                    resumen.con_indicativo,
                                    "contacto",
                                    "contactos"
                                )}
                                .
                                {sinIndicativo > 0 &&
                                    ` ${
                                        sinIndicativo === 1
                                            ? "Se omite 1 contacto"
                                            : `Se omiten ${sinIndicativo} contactos`
                                    } sin indicativo en el nombre: ADIF lo exige.`}
                            </>
                        }
                        vacio={!resumen.registros_adif}
                    />
                </>
            )}

            <Boton
                onClick={cerrar}
                className="tecla h-10 px-4 self-end border border-escborde"
            >
                Cerrar
            </Boton>
        </div>
    );
};
