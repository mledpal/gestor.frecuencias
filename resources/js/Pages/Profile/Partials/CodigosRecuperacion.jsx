import { useState } from "react";
import SecondaryButton from "@/Components/SecondaryButton";

export const CodigosRecuperacion = ({ codigos }) => {
    const [aviso, setAviso] = useState("");

    const copiar = () =>
        // En http no hay portapapeles: se avisa para copiarlos a mano.
        Promise.resolve()
            .then(() => navigator.clipboard.writeText(codigos.join("\n")))
            .then(() => setAviso("Copiados."))
            .catch(() => setAviso("No se han podido copiar. Cópialos a mano."));

    return (
        <section className="max-w-xl">
            <h2 className="text-lg font-medium text-texto">
                Guarda tus códigos de recuperación
            </h2>
            <p className="mt-1 text-sm text-rotulo">
                Te permiten entrar si pierdes el móvil. Cada uno sirve una sola
                vez y no volverán a mostrarse.
            </p>

            <ul className="my-6 grid grid-cols-2 gap-2 font-mono text-texto select-all">
                {codigos.map((codigo) => (
                    <li key={codigo}>{codigo}</li>
                ))}
            </ul>

            <div className="flex items-center gap-4">
                <SecondaryButton onClick={copiar}>Copiar</SecondaryButton>
                <p role="status" className="text-sm text-rotulo">
                    {aviso}
                </p>
            </div>
        </section>
    );
};
