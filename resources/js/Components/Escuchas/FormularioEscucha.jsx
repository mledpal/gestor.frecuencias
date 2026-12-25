import { useState } from "react";
import { Boton } from "@/Components/Boton/Boton";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import { aCampoFecha, deCampoFecha } from "@/Helpers/escuchas";

const CAMPO =
    "mt-1 block w-full rounded-lg border-escborde bg-campo text-campotexto";

/** Detalles de una escucha nueva o ya registrada, dentro de un Dialogo. */
export const FormularioEscucha = ({ escucha, guardar, cerrar }) => {
    const [fechaInicial] = useState(() =>
        aCampoFecha(escucha?.oida_en ?? new Date())
    );
    const [fecha, setFecha] = useState(fechaInicial);
    const [calidad, setCalidad] = useState(escucha?.calidad ?? 0);
    const [notas, setNotas] = useState(escucha?.notas ?? "");
    const [gps, setGps] = useState(escucha?.gps ?? "");
    const [errores, setErrores] = useState({});
    const [ocupado, setOcupado] = useState(false);

    const enviar = async (e) => {
        e.preventDefault();
        // El diálogo cuelga de la ficha: sin esto React también la enviaría.
        e.stopPropagation();
        setOcupado(true);
        setErrores({});

        const datos = { calidad: Number(calidad), notas, gps };
        // El campo no tiene segundos: si no se toca, se conserva la hora exacta.
        if (!escucha || fecha !== fechaInicial)
            datos.oida_en = deCampoFecha(fecha);

        try {
            await guardar(datos, escucha?.id);
            cerrar();
        } catch (error) {
            setErrores(
                Object.keys(error.campos ?? {}).length
                    ? error.campos
                    : { general: error.message }
            );
            setOcupado(false);
        }
    };

    const ubicar = () =>
        navigator.geolocation?.getCurrentPosition(
            ({ coords }) =>
                setGps(
                    `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`
                ),
            () => setErrores({ gps: "No se pudo obtener tu ubicación" })
        );

    return (
        <form
            onSubmit={enviar}
            className="m-auto w-full max-w-md p-5 rounded-lg border border-escborde bg-panel text-texto flex flex-col gap-4"
        >
            <h2 id="titulo_escucha" className="text-lg font-bold">
                {escucha ? "Detalles de la escucha" : "Añadir una escucha"}
            </h2>

            <div>
                <InputLabel htmlFor="escucha_fecha" value="Fecha y hora" />
                <input
                    type="datetime-local"
                    id="escucha_fecha"
                    className={CAMPO}
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    required
                />
                <InputError message={errores.oida_en} className="mt-1" />
            </div>

            <div>
                <InputLabel htmlFor="escucha_calidad" value="Calidad" />
                <select
                    id="escucha_calidad"
                    className={CAMPO}
                    value={calidad}
                    onChange={(e) => setCalidad(e.target.value)}
                >
                    <option value={0}>Sin valorar</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                            {n} de 5
                        </option>
                    ))}
                </select>
                <InputError message={errores.calidad} className="mt-1" />
            </div>

            <div>
                <InputLabel htmlFor="escucha_notas" value="Notas" />
                <textarea
                    id="escucha_notas"
                    className={CAMPO}
                    rows={3}
                    maxLength={2000}
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                />
                <InputError message={errores.notas} className="mt-1" />
            </div>

            <div>
                <InputLabel htmlFor="escucha_gps" value="Dónde estabas (GPS)" />
                <div className="flex gap-2">
                    <input
                        type="text"
                        id="escucha_gps"
                        className={CAMPO}
                        placeholder="38.0902, -3.6244"
                        value={gps}
                        onChange={(e) => setGps(e.target.value)}
                    />
                    <button
                        type="button"
                        title="Usar mi ubicación"
                        aria-label="Usar mi ubicación"
                        className="tecla mt-1 w-11 shrink-0 rounded-lg border border-escborde"
                        onClick={ubicar}
                    >
                        <i
                            className="fa-solid fa-location-crosshairs"
                            aria-hidden="true"
                        ></i>
                    </button>
                </div>
                <InputError message={errores.gps} className="mt-1" />
            </div>

            <p className="text-sm text-rotulo">
                Las notas y la ubicación solo las ves tú.
            </p>
            <InputError message={errores.general} />

            <div className="flex justify-end gap-2">
                <Boton
                    onClick={cerrar}
                    className="tecla h-10 px-4 border border-escborde"
                >
                    Cancelar
                </Boton>
                <Boton
                    type="submit"
                    disabled={ocupado}
                    className="accion h-10 px-4"
                >
                    Guardar
                </Boton>
            </div>
        </form>
    );
};
