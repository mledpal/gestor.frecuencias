import { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { TEMAS, aplicarTema } from "@/Helpers/temas";
import "./selectorTema.css";

/** Muestra en miniatura de un tema: hereda sus tokens por data-tema. */
const Muestra = ({ tema }) => (
    <span className="muestra-tema" data-tema={tema} aria-hidden="true">
        <span className="muestra-lcd">145.500</span>
        <span className="muestra-fila">
            <span className="muestra-campo" />
            <span className="muestra-accion" />
        </span>
    </span>
);

/**
 * Elección del tema visual. Se aplica al momento y se guarda en el perfil;
 * si el servidor falla, se vuelve al tema anterior.
 */
export const SelectorTema = ({ className = "" }) => {
    const { tema: guardado } = usePage().props;
    const [elegido, setElegido] = useState(guardado);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState("");

    const elegir = (tema) => {
        if (tema === elegido || guardando) return;

        const mostrar = (id) => {
            setElegido(id);
            aplicarTema(id);
        };
        let correcto = false;

        mostrar(tema);
        setMensaje("");
        setGuardando(true);

        router.patch(
            route("profile.tema"),
            { tema },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    correcto = true;
                },
                onFinish: () => {
                    setGuardando(false);
                    if (correcto) {
                        setMensaje("Tema guardado.");
                    } else {
                        mostrar(guardado);
                        setMensaje("No se ha podido guardar el tema.");
                    }
                },
            }
        );
    };

    return (
        <fieldset className={className}>
            <legend className="text-lg font-medium">Aspecto</legend>
            <p className="mt-1 text-sm text-rotulo">
                Elige cómo quieres ver la web. Solo cambia para ti.
            </p>

            <div className="selector-tema">
                {TEMAS.map(({ id, nombre, descripcion }) => (
                    <label key={id} className="opcion-tema">
                        <input
                            type="radio"
                            name="tema"
                            value={id}
                            checked={elegido === id}
                            onChange={() => elegir(id)}
                            className="sr-only"
                        />
                        <Muestra tema={id} />
                        <span className="font-semibold">{nombre}</span>
                        <span className="text-sm text-rotulo">
                            {descripcion}
                        </span>
                    </label>
                ))}
            </div>

            <p className="mt-3 text-sm text-rotulo" role="status">
                {mensaje}
            </p>
        </fieldset>
    );
};
