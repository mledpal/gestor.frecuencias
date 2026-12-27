import { memo } from "react";
import { FrecuenciaComprobada } from "./Icons/FrecuenciaComprobada";
import { Repetidor } from "./Icons/Repetidor";
import { Gps } from "./Icons/Gps";
import { Privado } from "./Icons/Privado";
import { Favorito } from "./Icons/Favorito";
import { CabeceraOrden } from "@/Components/Orden/CabeceraOrden";
import { formatearEscucha } from "@/Helpers/escuchas";
import { CAMPOS_ORDEN } from "@/Helpers/filtrosContactos";

const COLUMNAS = [
    "frecuencia",
    "nombre",
    "localidad",
    "tipo",
    "modo",
    "fecha",
    "escucha",
];

/** Contactos en tabla, alternativa a ListaContactos en pantallas grandes. */
export const TablaContactos = memo(function TablaContactos({
    contactos,
    setDatos,
    orden,
    ordenarPor,
}) {
    if (!contactos?.length) {
        return (
            <p className="grow grid place-items-center text-rotulo">
                No hay contactos
            </p>
        );
    }

    return (
        <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-panel text-rotulo">
                <tr className="border-b border-escborde">
                    {COLUMNAS.map((campo) => (
                        <CabeceraOrden
                            key={campo}
                            campo={campo}
                            etiqueta={CAMPOS_ORDEN[campo]}
                            orden={orden}
                            ordenarPor={ordenarPor}
                        />
                    ))}
                    <th scope="col" className="px-4 py-3 font-medium">
                        Estado
                    </th>
                </tr>
            </thead>
            <tbody>
                {contactos.map((c) => (
                    <tr
                        key={c.id}
                        onClick={() => setDatos(c)}
                        className="border-b border-escborde cursor-pointer hover:bg-campo"
                    >
                        <th scope="row" className="px-4 py-3">
                            <button
                                type="button"
                                className="font-lcd text-lg font-semibold tabular-nums"
                            >
                                {c.frecuencia.frecuencia}
                            </button>
                        </th>
                        <td className="px-4 py-3">{c.nombre}</td>
                        <td className="px-4 py-3">
                            {c.localizacion?.localidad}
                        </td>
                        <td className="px-4 py-3">
                            <span className="flex items-center gap-2">
                                <span
                                    className={`tinte-tipo w-2.5 h-2.5 shrink-0 rounded-full bg-${c.tipo.color}`}
                                    aria-hidden="true"
                                />
                                {c.tipo.nombre}
                            </span>
                        </td>
                        <td className="px-4 py-3">{c.modo?.nombre}</td>
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                            {c.fecha?.split("-").reverse().join("/")}
                        </td>
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                            {formatearEscucha(c.ultima_escucha)}
                        </td>
                        <td className="px-4 py-3">
                            <span className="flex flex-wrap gap-1">
                                {c.repetidor_id > 0 && (
                                    <Repetidor repetidor={c.repetidor_id} />
                                )}
                                {c.localizacion?.gps && (
                                    <Gps gps={c.localizacion.gps} />
                                )}
                                {!!c.privado && <Privado privado />}
                                {!!c.comprobado && (
                                    <FrecuenciaComprobada comprobada />
                                )}
                                {!!c.favorito && <Favorito favorito />}
                            </span>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
});
