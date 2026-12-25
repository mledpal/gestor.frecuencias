import { Boton } from "@/Components/Boton/Boton";

/** Cartel con lo último que se ha añadido (config/novedades.php). */
export const Novedades = ({ puntos, cerrar }) => (
    <div className="m-auto w-full max-w-lg p-6 rounded-lg border border-escborde bg-panel text-texto flex flex-col gap-5">
        <h2 id="titulo_novedades" className="text-xl font-bold">
            Novedades
        </h2>
        <ul className="flex flex-col gap-4">
            {puntos.map(({ icono, titulo, texto }) => (
                <li key={titulo} className="flex gap-4">
                    <i
                        className={`fa-solid ${icono} w-6 shrink-0 mt-1 text-center text-enlace`}
                        aria-hidden="true"
                    ></i>
                    <div>
                        <h3 className="font-semibold">{titulo}</h3>
                        <p className="text-sm text-rotulo">{texto}</p>
                    </div>
                </li>
            ))}
        </ul>
        <Boton onClick={cerrar} className="accion h-11 px-6 self-end">
            Entendido
        </Boton>
    </div>
);
