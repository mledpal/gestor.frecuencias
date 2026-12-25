import { useState } from "react";
import { Boton } from "@/Components/Boton/Boton";
import { formatearEscucha } from "@/Helpers/escuchas";
import { useSdr } from "./SdrContext";
import { useOrden } from "./useOrden";

const CAMPO =
    "rounded-lg border-escborde bg-campo text-campotexto disabled:opacity-50";

/** Número que se guarda al salir del campo, dentro de sus límites. */
const Numero = ({ etiqueta, unidad, valor, min, max, guardar }) => {
    const [texto, setTexto] = useState(String(valor));

    const confirmar = () => {
        const numero = Number(texto);
        const valido =
            texto.trim() !== "" && Number.isFinite(numero)
                ? Math.min(max, Math.max(min, numero))
                : valor;
        setTexto(String(valido));
        if (valido !== valor) guardar(valido);
    };

    return (
        <label className="flex items-center justify-between gap-3">
            <span>{etiqueta}</span>
            <span className="flex items-center gap-2 shrink-0">
                <input
                    type="number"
                    className={`${CAMPO} w-24`}
                    min={min}
                    max={max}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    onBlur={confirmar}
                />
                <span className="w-8 text-rotulo">{unidad}</span>
            </span>
        </label>
    );
};

const Apartado = ({ titulo, children }) => (
    <section className="p-4 rounded-md border border-escborde flex flex-col gap-3 text-sm">
        <h3 className="text-base font-semibold">{titulo}</h3>
        {children}
    </section>
);

const Conexion = () => {
    const { ajustes, cambiarAjustes, configurado, conectado, estado, error } =
        useSdr();
    const [clave, setClave] = useState(ajustes.clave);
    const [puerto, setPuerto] = useState(String(ajustes.puerto));

    const conectar = (e) => {
        e.preventDefault();
        cambiarAjustes({ clave: clave.trim(), puerto: Number(puerto) });
    };

    return (
        <Apartado titulo="Conexión">
            {!configurado && (
                <p className="text-rotulo">
                    Hace falta el plugin de Radioescucha en SDR#, en este mismo
                    ordenador. Ábrelo en SDR# (menú → Plugins → Radioescucha),
                    copia la clave y pégala aquí. El navegador puede pedirte
                    permiso para acceder a aplicaciones de este equipo.
                </p>
            )}
            <form onSubmit={conectar} className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1 grow">
                    Clave
                    <input
                        type="password"
                        autoComplete="off"
                        required
                        className={CAMPO}
                        value={clave}
                        onChange={(e) => setClave(e.target.value)}
                    />
                </label>
                <label className="flex flex-col gap-1">
                    Puerto
                    <input
                        type="number"
                        required
                        min="1024"
                        max="65535"
                        className={`${CAMPO} w-28`}
                        value={puerto}
                        onChange={(e) => setPuerto(e.target.value)}
                    />
                </label>
                <Boton type="submit" className="accion h-10 px-4">
                    Conectar
                </Boton>
                {configurado && (
                    <Boton
                        onClick={() => {
                            setClave("");
                            cambiarAjustes({ clave: "" });
                        }}
                        className="tecla h-10 px-4 border border-escborde"
                    >
                        Desconectar
                    </Boton>
                )}
            </form>
            <p role="status" className="empty:hidden">
                {conectado
                    ? `Conectado${estado.funcionando ? "" : ". El receptor está parado"}.`
                    : configurado && !error && "Conectando…"}
            </p>
            {error && (
                <p role="alert" className="text-error">
                    {error}
                </p>
            )}
        </Apartado>
    );
};

const PorRevisar = () => {
    const { porRevisar, propios, asignar, descartar } = useSdr();
    const { ocupado, fallo, ejecutar } = useOrden();

    if (!porRevisar.length) return null;

    return (
        <Apartado titulo={`Por revisar (${porRevisar.length})`}>
            <p className="text-rotulo">
                Varios contactos comparten la frecuencia. ¿Quién era?
            </p>
            {fallo && (
                <p role="alert" className="text-error">
                    {fallo}
                </p>
            )}
            <ul className="max-h-72 overflow-y-auto border-t border-escborde">
                {porRevisar.map((d) => (
                    <li
                        key={d.uuid}
                        className="py-2 border-b border-escborde flex flex-col gap-2"
                    >
                        <span className="font-lcd font-semibold tabular-nums">
                            {formatearEscucha(d.inicio)} ·{" "}
                            {(d.frecuencia / 1e6).toFixed(4)} MHz ·{" "}
                            {Math.round(d.snr)} dB
                        </span>
                        <span className="flex flex-wrap gap-2">
                            {propios
                                .filter((c) => d.contactos.includes(c.id))
                                .map((c) => (
                                    <Boton
                                        key={c.id}
                                        disabled={ocupado}
                                        onClick={() =>
                                            ejecutar(() => asignar(d, c.id))
                                        }
                                        className="tecla min-h-9 px-3 border border-escborde normal-case"
                                    >
                                        {c.nombre}
                                    </Boton>
                                ))}
                            <Boton
                                disabled={ocupado}
                                onClick={() => ejecutar(() => descartar(d))}
                                className="min-h-9 px-3 text-rotulo"
                            >
                                Descartar
                            </Boton>
                        </span>
                    </li>
                ))}
            </ul>
        </Apartado>
    );
};

const Registro = () => {
    const { ajustes, cambiarAjustes } = useSdr();

    return (
        <Apartado titulo="Apuntar escuchas automáticamente">
            <label className="flex items-start gap-3">
                <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={ajustes.registrar}
                    onChange={(e) =>
                        cambiarAjustes({ registrar: e.target.checked })
                    }
                />
                <span>
                    Apuntar una escucha cuando haya señal en la frecuencia de
                    uno de mis contactos
                    <span className="block text-rotulo">
                        Se detecta que hay señal, no quién habla. Saldrán
                        marcadas como SDR para que las confirmes o las borres.
                    </span>
                </span>
            </label>
            <Numero
                etiqueta="Señal mínima sobre el ruido"
                unidad="dB"
                min={3}
                max={80}
                valor={ajustes.umbral}
                guardar={(umbral) => cambiarAjustes({ umbral })}
            />
            <Numero
                etiqueta="Duración mínima"
                unidad="s"
                min={1}
                max={600}
                valor={ajustes.segundos}
                guardar={(segundos) => cambiarAjustes({ segundos })}
            />
            <Numero
                etiqueta="Silencio para contar otra escucha"
                unidad="min"
                min={0}
                max={1440}
                valor={ajustes.agrupar}
                guardar={(agrupar) => cambiarAjustes({ agrupar })}
            />
        </Apartado>
    );
};

const Escaner = () => {
    const { ajustes, cambiarAjustes, conectado, estado, propios, escanear } =
        useSdr();
    const { ocupado, fallo, ejecutar } = useOrden();
    const elegidos = Array.isArray(ajustes.escanear) ? ajustes.escanear : null;
    const total = elegidos
        ? propios.filter((c) => elegidos.includes(c.id)).length
        : ajustes.escanear === "todos"
          ? propios.length
          : propios.filter((c) => c.favorito).length;

    const alternar = (id) =>
        cambiarAjustes({
            escanear: elegidos.includes(id)
                ? elegidos.filter((e) => e !== id)
                : [...elegidos, id],
        });

    return (
        <Apartado titulo="Escáner">
            <p className="text-rotulo">
                Recorre los contactos y se para donde haya señal. Si cambias la
                frecuencia a mano en SDR#, se detiene.
            </p>
            <label className="flex items-center justify-between gap-3">
                Contactos
                <select
                    className={CAMPO}
                    value={elegidos ? "elegidos" : ajustes.escanear}
                    onChange={({ target: { value } }) =>
                        cambiarAjustes({
                            escanear:
                                value === "elegidos"
                                    ? propios
                                          .filter((c) => c.favorito)
                                          .map((c) => c.id)
                                    : value,
                        })
                    }
                >
                    <option value="favoritos">Favoritos</option>
                    <option value="todos">Todos</option>
                    <option value="elegidos">Elegir…</option>
                </select>
            </label>
            {elegidos && (
                <ul className="max-h-56 overflow-y-auto border-y border-escborde">
                    {propios.map((c) => (
                        <li key={c.id}>
                            <label className="py-1.5 flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={elegidos.includes(c.id)}
                                    onChange={() => alternar(c.id)}
                                />
                                <span className="grow min-w-0 truncate">
                                    {c.nombre}
                                </span>
                                <span className="font-lcd tabular-nums">
                                    {c.frecuencia?.frecuencia}
                                </span>
                            </label>
                        </li>
                    ))}
                </ul>
            )}
            <Numero
                etiqueta="Espera tras perder la señal"
                unidad="s"
                min={0}
                max={600}
                valor={ajustes.espera}
                guardar={(espera) => cambiarAjustes({ espera })}
            />
            <div className="flex flex-wrap items-center gap-3">
                <Boton
                    disabled={!conectado || ocupado || (!total && !estado?.escaneando)}
                    onClick={() =>
                        ejecutar(() => escanear(!estado.escaneando))
                    }
                    className="accion h-10 px-4"
                >
                    {estado?.escaneando ? "Parar" : "Empezar"}
                </Boton>
                <span className="text-rotulo">
                    {total === 1 ? "1 contacto" : `${total} contactos`}
                </span>
            </div>
            {fallo && (
                <p role="alert" className="text-error">
                    {fallo}
                </p>
            )}
        </Apartado>
    );
};

/** Diálogo de SDR#: conexión, registro automático y escáner. */
export const PanelSdr = ({ cerrar }) => {
    const { configurado } = useSdr();

    return (
        <div className="m-auto w-full max-w-xl p-6 rounded-lg border border-escborde bg-panel text-texto flex flex-col gap-4">
            <h2 id="titulo_sdr" className="text-xl font-bold">
                Receptor SDR#
            </h2>
            <PorRevisar />
            <Conexion />
            {configurado && (
                <>
                    <Registro />
                    <Escaner />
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
