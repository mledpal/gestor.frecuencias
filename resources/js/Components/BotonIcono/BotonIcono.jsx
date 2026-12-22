/** Botón de solo icono de las barras de herramientas. */
export const BotonIcono = ({ icono, titulo, activo = false, ...props }) => (
    <button
        type="button"
        title={titulo}
        aria-label={titulo}
        className={`w-10 h-10 rounded-md border grid place-items-center transition-colors ${
            activo
                ? "tecla border-escborde text-enlace"
                : "border-transparent text-rotulo hover:border-escborde hover:text-texto"
        }`}
        {...props}
    >
        <i className={`fa-solid ${icono}`} aria-hidden="true"></i>
    </button>
);
