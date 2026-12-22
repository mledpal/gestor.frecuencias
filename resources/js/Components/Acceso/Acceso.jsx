import { usePage } from "@inertiajs/react";
import { SelectForm } from "../Forms/SelectForm";
import { temaDePagina } from "@/Helpers/temas";
import { Dial, Mando, Teclado, Torre } from "./Adornos";
import "./acceso.css";

/**
 * Marco de las pantallas de acceso (entrar, registro, contraseñas...). El
 * formulario es siempre el mismo; cada tema solo cambia los adornos que lo
 * rodean, que se ocultan en pantallas pequeñas (ver acceso.css).
 */
export const Acceso = ({ form, titulo, status }) => {
    const tema = temaDePagina(usePage());

    return (
        <main className={`acceso acceso-${tema}`}>
            {tema === "acero" && <Torre />}

            <div className="acceso-equipo">
                {tema === "aluminio" && <Dial />}
                {tema === "grafito" && (
                    <div className="acceso-lateral">
                        <Mando tamano={88} />
                        <Mando tamano={88} />
                    </div>
                )}

                <div className="acceso-pantalla">
                    <p className="acceso-marca">Radioescucha</p>
                    <h1>{titulo}</h1>
                    <SelectForm form={form} status={status} />
                </div>

                {tema !== "acero" && (
                    <div className="acceso-lateral">
                        {tema === "grafito" && <Teclado />}
                        <Mando tamano={tema === "grafito" ? 180 : 230} />
                    </div>
                )}
            </div>
        </main>
    );
};
