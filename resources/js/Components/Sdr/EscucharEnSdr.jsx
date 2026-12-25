import { Boton } from "@/Components/Boton/Boton";
import { sintoniaDe } from "@/Helpers/sdr";
import { useSdr } from "./SdrContext";
import { useOrden } from "./useOrden";

/** Botón de la ficha para sintonizar el contacto. Usar con `key={contacto.id}`. */
export const EscucharEnSdr = ({ contacto, className = "" }) => {
    const { configurado, sintonizar } = useSdr();
    const { ocupado, fallo, ejecutar } = useOrden();

    if (!configurado || !sintoniaDe(contacto)) return null;

    return (
        <section
            aria-label="SDR#"
            className={`${className} p-4 gap-2 text-sm`}
        >
            <Boton
                onClick={() => ejecutar(() => sintonizar(contacto))}
                disabled={ocupado}
                className="accion h-11 px-4 w-full"
            >
                <i
                    className="fa-solid fa-tower-broadcast mr-2"
                    aria-hidden="true"
                ></i>
                Escuchar en SDR#
            </Boton>
            {fallo && (
                <p role="alert" className="text-error">
                    {fallo}
                </p>
            )}
        </section>
    );
};
