import { useContext, useState } from "react";
import { AppContext } from "@/Components/AppProvider";
import { modoContacto } from "@/Helpers/sdr";
import { useSdr } from "./SdrContext";
import { useOrden } from "./useOrden";

const BOTON =
    "tecla h-8 px-3 rounded-md border border-escborde text-xs font-semibold whitespace-nowrap disabled:opacity-50";

/** Lo que suena en SDR#, bajo la cabecera. Solo si se ha configurado. */
export const BarraSdr = () => {
    const {
        setContactoActivo,
        setVista,
        isSmallScreen,
        setDialogo,
        setBorrador,
        selects,
    } = useContext(AppContext);
    const {
        configurado,
        estado,
        error,
        sintonizados,
        porRevisar,
        escanear,
        saltar,
        apuntar,
    } = useSdr();
    const { ocupado, fallo, ejecutar } = useOrden();
    // Escucha recién apuntada, mientras no se cambie de frecuencia.
    const [apuntada, setApuntada] = useState(null);

    if (!configurado) return null;

    const abrir = (contacto) => {
        setVista(isSmallScreen ? "movil" : "main");
        setContactoActivo(contacto);
    };

    const crear = () => {
        const nombreModo = modoContacto(estado.modo);
        const modo = Object.entries(selects?.modos ?? {}).find(
            ([, nombre]) => nombre === nombreModo
        );
        setBorrador({
            frecuencia: { frecuencia: (estado.frecuencia / 1e6).toFixed(4) },
            modo_id: modo ? Number(modo[0]) : -1,
        });
        setVista(isSmallScreen ? "crear_contacto" : "main");
    };

    const unico = sintonizados.length === 1 ? sintonizados[0] : null;

    return (
        <section
            aria-label="SDR#"
            className="shrink-0 min-h-11 px-3 py-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 bg-panel border-b border-escborde text-sm"
        >
            <button
                type="button"
                className="flex items-center gap-2 font-semibold"
                onClick={() => setDialogo("sdr")}
                title="Ajustes de SDR#"
            >
                <span
                    className="led"
                    data-encendido={!!estado?.senal}
                    style={{ "--color-led": "var(--esc-led-rx)" }}
                />
                SDR#
            </button>

            {!estado ? (
                <span className="text-rotulo">
                    {error ? "Sin conexión" : "Conectando…"}
                </span>
            ) : !estado.funcionando ? (
                <span className="text-rotulo">Conectado, receptor parado</span>
            ) : (
                <>
                    <span className="font-lcd font-semibold tabular-nums">
                        {(estado.frecuencia / 1e6).toFixed(4)} MHz{" "}
                        <span className="text-rotulo font-normal">
                            {estado.modo}
                        </span>
                    </span>
                    <span className="flex items-center gap-2 text-rotulo tabular-nums">
                        <span
                            aria-hidden="true"
                            className="w-20 h-2 rounded-full overflow-hidden bg-lcdoff"
                        >
                            <span
                                className="block h-full bg-ledrx transition-[width] duration-300"
                                style={{
                                    width: `${Math.min(100, estado.snr * 2)}%`,
                                }}
                            />
                        </span>
                        <span className="w-11" title="Señal sobre el ruido">
                            {Math.round(estado.snr)} dB
                        </span>
                    </span>
                    <span className="min-w-0 flex flex-wrap gap-x-3">
                        {sintonizados.length ? (
                            sintonizados.slice(0, 3).map((c) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    className="enlace truncate max-w-60"
                                    onClick={() => abrir(c)}
                                >
                                    {c.nombre}
                                </button>
                            ))
                        ) : (
                            <span className="text-rotulo">
                                Sin contacto en esta frecuencia
                            </span>
                        )}
                        {sintonizados.length > 3 && (
                            <span className="text-rotulo">
                                y {sintonizados.length - 3} más
                            </span>
                        )}
                    </span>
                </>
            )}

            <span className="ml-auto flex flex-wrap items-center gap-2">
                {fallo && (
                    <span role="alert" className="text-error">
                        {fallo}
                    </span>
                )}
                <span role="status" className="text-rotulo empty:hidden">
                    {apuntada &&
                        apuntada.frecuencia === estado?.frecuencia &&
                        `Apuntada: ${apuntada.nombre}`}
                </span>
                {porRevisar.length > 0 && (
                    <button
                        type="button"
                        className={BOTON}
                        onClick={() => setDialogo("sdr")}
                    >
                        {porRevisar.length} por revisar
                    </button>
                )}
                {estado?.escaneando && (
                    <>
                        <button
                            type="button"
                            className={BOTON}
                            disabled={ocupado}
                            onClick={() => ejecutar(saltar)}
                            title="No volver a este canal hasta reiniciar el escáner"
                        >
                            Saltar canal
                        </button>
                        <button
                            type="button"
                            className={BOTON}
                            disabled={ocupado}
                            onClick={() => ejecutar(() => escanear(false))}
                        >
                            Parar escáner
                        </button>
                    </>
                )}
                {estado?.funcionando && !estado.escaneando && (
                    <>
                        {unico && (
                            <button
                                type="button"
                                className={BOTON}
                                disabled={ocupado}
                                onClick={() =>
                                    ejecutar(async () => {
                                        await apuntar(unico.id);
                                        setApuntada({
                                            nombre: unico.nombre,
                                            frecuencia: estado.frecuencia,
                                        });
                                    })
                                }
                            >
                                Lo acabo de oír
                            </button>
                        )}
                        {!sintonizados.length && (
                            <button
                                type="button"
                                className={BOTON}
                                onClick={crear}
                            >
                                Crear contacto
                            </button>
                        )}
                    </>
                )}
            </span>
        </section>
    );
};
