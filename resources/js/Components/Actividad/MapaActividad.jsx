import { useState } from "react";
import {
    DIAS,
    NIVELES,
    describirCelda,
    horaPunta,
    maximo,
    nivel,
} from "@/Helpers/actividad";

/** Un solo tono, del fondo al color de acento del tema. */
const colorNivel = (n) =>
    n
        ? `color-mix(in oklab, var(--esc-enlace) ${(n / NIVELES) * 100}%, var(--esc-panel))`
        : "color-mix(in oklab, var(--esc-borde) 28%, var(--esc-panel))";

/**
 * Mapa de calor de escuchas por día y hora. Es una tabla de verdad, así que
 * con lector de pantalla se recorre con sus números.
 */
export const MapaActividad = ({ celdas, etiqueta }) => {
    const [senalada, setSenalada] = useState(null);
    const max = maximo(celdas);
    const punta = horaPunta(celdas);

    const mostrada = senalada
        ? describirCelda(...senalada, celdas[senalada[0]][senalada[1]])
        : punta
          ? `Más actividad: ${describirCelda(punta.dia, punta.hora, punta.n)}`
          : "Señala una casilla para ver sus escuchas";

    return (
        <div className="w-full">
            <table
                className="w-full table-fixed border-separate border-spacing-[2px]"
                onPointerLeave={() => setSenalada(null)}
            >
                <caption className="sr-only">{etiqueta}</caption>
                <thead>
                    <tr className="text-[.7rem] text-rotulo font-lcd tabular-nums">
                        <td className="w-8" />
                        {celdas[0].map((_, hora) => (
                            <th
                                key={hora}
                                scope="col"
                                className="p-0 font-normal text-left whitespace-nowrap"
                            >
                                <span
                                    className={hora % 3 ? "sr-only" : undefined}
                                >
                                    {hora}
                                    <span className="sr-only"> h</span>
                                </span>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {celdas.map((horas, dia) => (
                        <tr key={DIAS[dia]}>
                            <th
                                scope="row"
                                className="p-0 text-[.7rem] font-normal text-left text-rotulo"
                            >
                                <span aria-hidden="true">
                                    {DIAS[dia].slice(0, 3)}
                                </span>
                                <span className="sr-only">{DIAS[dia]}</span>
                            </th>
                            {horas.map((n, hora) => {
                                const activa =
                                    senalada?.[0] === dia &&
                                    senalada?.[1] === hora;
                                const senalar = () => setSenalada([dia, hora]);

                                return (
                                    <td
                                        key={hora}
                                        data-nivel={nivel(n, max)}
                                        className={`h-[18px] p-0 rounded-[3px] ${
                                            activa
                                                ? "outline-2 outline-texto"
                                                : ""
                                        }`}
                                        style={{
                                            background: colorNivel(
                                                nivel(n, max)
                                            ),
                                        }}
                                        onPointerEnter={senalar}
                                        onPointerDown={senalar}
                                    >
                                        <span className="sr-only">{n}</span>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>

            <div
                aria-hidden="true"
                className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs"
            >
                <span>{mostrada}</span>
                <span className="flex items-center gap-[2px] text-rotulo">
                    <span className="mr-1">0</span>
                    {Array.from({ length: NIVELES + 1 }, (_, n) => (
                        <span
                            key={n}
                            className="w-3 h-3 rounded-[3px]"
                            style={{ background: colorNivel(n) }}
                        />
                    ))}
                    <span className="ml-1">{max}</span>
                </span>
            </div>
        </div>
    );
};
