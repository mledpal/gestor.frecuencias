/**
 * Temas visuales disponibles. Los ids coinciden con App\Enums\Tema y con los
 * selectores [data-tema] de resources/css/temas.css.
 */
export const TEMA_POR_DEFECTO = "grafito";

export const TEMAS = [
    {
        id: "grafito",
        nombre: "Grafito",
        descripcion: "Oscuro, con pantalla gris hielo y detalles champán",
    },
    {
        id: "aluminio",
        nombre: "Aluminio",
        descripcion: "Claro, como el frontal de un receptor clásico",
    },
    {
        id: "acero",
        nombre: "Acero",
        descripcion: "Claro y sobrio, azul acero y cobre",
    },
];

/** Tema que debe mostrar una página de Inertia. */
export const temaDePagina = ({ props }) =>
    TEMAS.some(({ id }) => id === props?.tema)
        ? props.tema
        : TEMA_POR_DEFECTO;

export const aplicarTema = (tema) => {
    document.documentElement.dataset.tema = tema;
};
