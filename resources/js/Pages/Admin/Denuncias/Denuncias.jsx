import { useEffect, useState } from "react";
import { Boton } from "@/Components/Boton/Boton";
import { formatearEscucha, pedir } from "@/Helpers/escuchas";
import { nombreMotivo, nombreTipo, sinResueltas } from "@/Helpers/moderacion";

/** Denuncias pendientes de revisar, de la más antigua a la más reciente. */
export const Denuncias = ({ setVista }) => {
    const [denuncias, setDenuncias] = useState(null);
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        pedir(route("admin_denuncias"))
            .then(({ cuerpo }) => setDenuncias(cuerpo))
            .catch((e) => setError(e.message));
    }, []);

    const resolver = async (denuncia, eliminar) => {
        setEnviando(true);
        setError(null);
        try {
            await pedir(
                route("admin_denuncia_resolver", { denuncia: denuncia.id }),
                "POST",
                { eliminar }
            );
            setDenuncias((lista) => sinResueltas(lista, denuncia));
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="w-full h-full overflow-y-auto">
            <header className="h-[75px] sticky top-0 z-20 w-full flex items-center justify-center bg-chasis">
                <h2>Denuncias</h2>
            </header>
            <div className="w-full max-w-3xl mx-auto p-4 flex flex-col gap-4">
                {error && (
                    <p role="alert" className="text-error">
                        {error}
                    </p>
                )}
                {!denuncias && !error && (
                    <p className="text-rotulo">Cargando…</p>
                )}
                {denuncias?.length === 0 && (
                    <p className="text-rotulo">
                        No hay denuncias por revisar.
                    </p>
                )}
                {denuncias?.map((d) => (
                    <article
                        key={d.id}
                        className="p-4 rounded-lg border border-escborde bg-panel text-texto flex flex-col gap-2 text-sm"
                    >
                        <h3 className="font-semibold">
                            {nombreMotivo(d.motivo)}
                        </h3>
                        <p className="text-rotulo">
                            Un {nombreTipo(d.tipo)} de {d.denunciado.username},
                            denunciado por{" "}
                            {d.denunciante?.username ?? "una cuenta borrada"}{" "}
                            el {formatearEscucha(d.created_at)}
                        </p>
                        <blockquote className="p-3 rounded-md bg-campo text-campotexto whitespace-pre-wrap break-words">
                            {d.extracto}
                        </blockquote>
                        {d.detalle && (
                            <p className="whitespace-pre-wrap break-words">
                                Detalles: {d.detalle}
                            </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                            {d.tipo === "usuario" ? (
                                <Boton
                                    onClick={() => setVista("admin_users")}
                                    className="tecla h-10 px-4 border border-escborde"
                                >
                                    Ir a usuarios
                                </Boton>
                            ) : (
                                <Boton
                                    onClick={() => resolver(d, true)}
                                    disabled={enviando}
                                    className="tecla h-10 px-4 border border-escborde text-error"
                                >
                                    Eliminar el {nombreTipo(d.tipo)}
                                </Boton>
                            )}
                            <Boton
                                onClick={() => resolver(d, false)}
                                disabled={enviando}
                                className="tecla h-10 px-4 border border-escborde"
                            >
                                Cerrar sin eliminar
                            </Boton>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
};
