/** Botón de filtro que se marca y se desmarca. */
export const Ficha = ({ activa, onClick, children }) => (
    <button
        type="button"
        aria-pressed={activa}
        onClick={onClick}
        className={`h-8 px-2.5 rounded-md border text-xs flex items-center gap-1.5 ${
            activa
                ? "tecla border-enlace text-enlace"
                : "border-escborde text-texto hover:bg-campo"
        }`}
    >
        {children}
    </button>
);
