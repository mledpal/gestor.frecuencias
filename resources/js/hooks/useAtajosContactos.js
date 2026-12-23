import { useEffect, useRef } from "react";

const CAMPOS = "input, textarea, select, [contenteditable='true']";

/**
 * Atajos de la pantalla de escritorio: "/" busca, "N" crea un contacto, las
 * flechas recorren la lista y Esc cierra la ficha.
 */
export const useAtajosContactos = (acciones) => {
    const ultimas = useRef(acciones);

    useEffect(() => {
        ultimas.current = acciones;
    });

    useEffect(() => {
        const alPulsar = (e) => {
            if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;

            // Con un diálogo o un aviso abierto, el teclado es suyo.
            if (
                document.querySelector(
                    "[data-floating-ui-portal] [role='dialog'], .swal2-modal"
                )
            )
                return;

            const { buscar, nuevo, mover, cerrar } = ultimas.current;
            const enBuscador = e.target.id === "buscador_contactos";

            if (e.key === "Escape") {
                // Desde un campo de la ficha, el primer Esc solo sale del
                // campo: cerrarla de golpe perdería lo que se está escribiendo.
                if (!enBuscador && e.target.matches?.(CAMPOS)) e.target.blur();
                else if (!enBuscador) cerrar();
                return;
            }

            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                // El mapa y la ficha usan las flechas para desplazarse.
                const libre =
                    enBuscador ||
                    e.target === document.body ||
                    (e.target.closest?.("#contactos") &&
                        !e.target.matches(CAMPOS));

                if (libre && mover(e.key === "ArrowDown" ? 1 : -1))
                    e.preventDefault();
                return;
            }

            if (e.target.matches?.(CAMPOS)) return;

            if (e.key === "/") {
                e.preventDefault();
                buscar();
            } else if (e.key.toLowerCase() === "n") {
                e.preventDefault();
                nuevo();
            }
        };

        document.addEventListener("keydown", alPulsar);
        return () => document.removeEventListener("keydown", alPulsar);
    }, []);
};
