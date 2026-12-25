import { memo } from "react";
import { FrecuenciaComprobada } from "./Icons/FrecuenciaComprobada";
import { ModoTransmision } from "./Icons/ModoTransmision";
import { Repetidor } from "./Icons/Repetidor";
import { Gps } from "./Icons/Gps";
import { Privado } from "./Icons/Privado";
import { Favorito } from "./Icons/Favorito";
import { formatearEscucha } from "@/Helpers/escuchas";

export const Contacto = memo(function Contacto({ datos, setDatos, activo }) {
    return (
        <button
            type="button"
            onClick={() => setDatos(datos)}
            aria-current={activo || undefined}
            className={`relative w-full shrink-0 pl-5 pr-3 py-3 border-b border-escborde text-left select-none flex flex-col gap-1 ${
                activo ? "lcd rounded-none!" : "text-texto hover:bg-campo"
            }`}
        >
            {/* Franja con el color del tipo de contacto. La clase se compone
                en ejecución: la cubre el safelist de app.css. */}
            <span
                className={`tinte-tipo absolute left-0 inset-y-0 w-1 bg-${datos.tipo?.color}`}
                aria-hidden="true"
            />
            <span className="w-full flex items-baseline justify-between gap-2">
                <span className="font-lcd text-xl font-semibold tabular-nums leading-tight">
                    {datos.frecuencia.frecuencia}
                </span>
                {datos.modo && <ModoTransmision modo={datos.modo.nombre} />}
            </span>
            <span className="w-full truncate text-sm">
                {[datos.nombre, datos.localizacion?.localidad]
                    .filter(Boolean)
                    .join(" · ")}
            </span>
            {datos.ultima_escucha && (
                <span
                    className={`text-xs tabular-nums ${
                        activo ? "" : "text-rotulo"
                    }`}
                >
                    <i
                        className="fa-solid fa-ear-listen mr-1"
                        aria-hidden="true"
                    ></i>
                    <span className="sr-only">Última escucha: </span>
                    {formatearEscucha(datos.ultima_escucha)}
                </span>
            )}
            <span className="flex gap-1 empty:hidden">
                {datos.repetidor_id > 0 && (
                    <Repetidor repetidor={datos.repetidor_id} />
                )}
                {datos.localizacion?.gps && (
                    <Gps gps={datos.localizacion.gps} />
                )}
                {!!datos.privado && <Privado privado />}
                {!!datos.comprobado && <FrecuenciaComprobada comprobada />}
                {!!datos.favorito && <Favorito favorito />}
            </span>
        </button>
    );
});
