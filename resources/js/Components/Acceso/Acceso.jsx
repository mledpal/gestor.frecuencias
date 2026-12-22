import { usePage } from "@inertiajs/react";
import { SelectForm } from "../Forms/SelectForm";
import { temaDePagina } from "@/Helpers/temas";
import { usePantallaPequena } from "@/hooks/usePantallaPequena";
import { Radio } from "../Radio/Radio";
import { Dial, Mando, Torre } from "./Adornos";
import "./acceso.css";

/**
 * Marco de las pantallas de acceso (entrar, registro, contraseñas...). El
 * formulario es siempre el mismo y cada tema cambia lo que lo rodea: la
 * emisora en grafito, un dial en aluminio y una antena en acero. En pantallas
 * pequeñas solo queda el formulario (ver acceso.css).
 */
export const Acceso = ({ form, titulo, status }) => {
    const tema = temaDePagina(usePage());
    const isSmallScreen = usePantallaPequena();

    const contenido = (
        <>
            <h1>{titulo}</h1>
            <SelectForm form={form} status={status} />
        </>
    );

    if (tema === "grafito" && !isSmallScreen) {
        return (
            <main className="acceso acceso-grafito">
                <Radio>{contenido}</Radio>
            </main>
        );
    }

    return (
        <main className={`acceso acceso-${tema}`}>
            {tema === "acero" && <Torre />}

            <div className="acceso-equipo">
                {tema === "aluminio" && <Dial />}

                <div className="acceso-pantalla">
                    <p className="acceso-marca">Radioescucha</p>
                    {contenido}
                </div>

                {tema === "aluminio" && (
                    <div className="acceso-lateral">
                        <Mando tamano={230} />
                    </div>
                )}
            </div>
        </main>
    );
};
