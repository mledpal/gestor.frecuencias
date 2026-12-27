import { useId, useState } from "react";
import { Boton } from "@/Components/Boton/Boton";
import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { pedir } from "@/Helpers/escuchas";
import { MOTIVOS, nombreTipo } from "@/Helpers/moderacion";

/**
 * Botón para denunciar un contenido y bloquear a su autor. Se despliega en su
 * sitio y no en un diálogo porque se usa dentro de otros diálogos, que se
 * cerrarían al pulsar fuera de ellos. Tampoco es un <form>: suele ir en uno.
 */
export const Moderar = ({
    tipo,
    elementoId,
    usuario,
    alBloquear,
    className = "",
}) => {
    const id = useId();
    const [abierto, setAbierto] = useState(false);
    const [motivo, setMotivo] = useState("");
    const [detalle, setDetalle] = useState("");
    const [confirmar, setConfirmar] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [denunciado, setDenunciado] = useState(false);
    const [error, setError] = useState(null);

    const enviar = async (peticion, alOk) => {
        setEnviando(true);
        setError(null);
        try {
            await peticion();
            alOk();
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    };

    const denunciar = () =>
        enviar(
            () =>
                pedir(route("denuncia_crear"), "POST", {
                    tipo,
                    elemento_id: elementoId,
                    motivo,
                    detalle: detalle.trim() || null,
                }),
            () => setDenunciado(true)
        );

    const bloquear = () => {
        if (!confirmar) return setConfirmar(true);

        return enviar(
            () =>
                pedir(
                    route("usuario_bloquear", { usuario: usuario.id }),
                    "POST"
                ),
            () => alBloquear?.(usuario.id)
        );
    };

    return (
        <div
            className={`flex flex-col items-end text-sm font-normal ${
                abierto ? "w-full" : ""
            } ${className}`}
        >
            <BotonIcono
                icono="fa-flag"
                titulo={`Denunciar o bloquear a ${usuario.username}`}
                activo={abierto}
                aria-expanded={abierto}
                onClick={() => setAbierto(!abierto)}
            />

            {abierto && (
                <div className="w-full mt-2 p-3 rounded-md border border-escborde bg-panel text-texto text-left flex flex-col gap-3">
                    {denunciado ? (
                        <p role="status">
                            Denuncia enviada. La revisaremos, y no diremos
                            quién la ha enviado.
                        </p>
                    ) : (
                        <>
                            <label htmlFor={`${id}-motivo`}>
                                Denunciar este {nombreTipo(tipo)}
                            </label>
                            <select
                                id={`${id}-motivo`}
                                value={motivo}
                                onChange={(e) => setMotivo(e.target.value)}
                                className="w-full rounded-lg bg-campo text-campotexto border-escborde text-sm"
                            >
                                <option value="">Elige un motivo</option>
                                {MOTIVOS.map(([valor, nombre]) => (
                                    <option key={valor} value={valor}>
                                        {nombre}
                                    </option>
                                ))}
                            </select>
                            <textarea
                                value={detalle}
                                onChange={(e) => setDetalle(e.target.value)}
                                maxLength={500}
                                rows={2}
                                aria-label="Detalles de la denuncia"
                                placeholder="Detalles (opcional)"
                                className="w-full rounded-lg bg-campo text-campotexto border-escborde text-sm"
                            />
                            <Boton
                                onClick={denunciar}
                                disabled={!motivo || enviando}
                                className="accion h-10 px-4"
                            >
                                Enviar denuncia
                            </Boton>
                        </>
                    )}

                    <hr className="border-escborde" />
                    {confirmar && (
                        <p>
                            Dejaréis de ver lo que publica el otro y no podréis
                            enviaros mensajes. Puedes deshacerlo en «Mi cuenta».
                        </p>
                    )}
                    <Boton
                        onClick={bloquear}
                        disabled={enviando}
                        className="tecla h-10 px-4 border border-escborde text-error"
                    >
                        {confirmar
                            ? "Confirmar bloqueo"
                            : `Bloquear a ${usuario.username}`}
                    </Boton>
                    {error && (
                        <p role="alert" className="text-error">
                            {error}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};
