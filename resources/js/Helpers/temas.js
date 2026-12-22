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

// Páginas con colores fijos oscuros, aún sin adaptar a los temas claros
// (misma regla en resources/views/app.blade.php).
const PAGINAS_SIN_ADAPTAR = ["Inicio"];

/** Tema que debe mostrar una página de Inertia. */
export const temaDePagina = ({ component, props }) => {
    const existe = TEMAS.some(({ id }) => id === props?.tema);

    return existe && !PAGINAS_SIN_ADAPTAR.includes(component)
        ? props.tema
        : TEMA_POR_DEFECTO;
};

export const aplicarTema = (tema) => {
    document.documentElement.dataset.tema = tema;
};
