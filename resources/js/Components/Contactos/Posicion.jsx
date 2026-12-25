import { useContext } from "react";
import { AppContext } from "@/Components/AppProvider";
import { posicionDe } from "@/Helpers/locator";

/** Locator del contacto y, desde la ubicación del usuario, distancia y rumbo. */
export const Posicion = ({ gps, className = "" }) => {
    const { userDB } = useContext(AppContext);
    const gpsPropio = userDB?.localizacion?.gps;
    const posicion = posicionDe(gps, gpsPropio);

    if (!posicion) return null;

    const datos = [
        ["Locator", posicion.locator],
        ["Distancia", posicion.distancia],
        ["Rumbo", posicion.rumbo],
    ].filter(([, valor]) => valor);

    return (
        <section
            aria-label="Posición"
            className={`${className} py-3 flex flex-wrap items-baseline justify-center gap-x-6 gap-y-1 text-sm`}
        >
            <dl className="flex flex-wrap justify-center gap-x-6 gap-y-1">
                {datos.map(([etiqueta, valor]) => (
                    <div key={etiqueta} className="flex items-baseline gap-2">
                        <dt className="text-xs text-rotulo">{etiqueta}</dt>
                        <dd className="font-lcd text-base font-semibold tabular-nums">
                            {valor}
                        </dd>
                    </div>
                ))}
            </dl>
            {!posicion.distancia && (
                <span className="text-xs text-rotulo">
                    Pon tu ubicación en{" "}
                    <a href={route("profile.edit")} className="enlace">
                        Mi cuenta
                    </a>{" "}
                    para ver la distancia y el rumbo.
                </span>
            )}
        </section>
    );
};
