/** Total que además filtra al pulsarlo. */
export const Cifra = ({ icono, etiqueta, valor, activo, onClick }) => (
    <button
        type="button"
        aria-pressed={activo}
        onClick={onClick}
        className={`tecla flex-1 min-w-[130px] px-4 py-2 rounded-md border flex items-center gap-3 text-left ${
            activo ? "border-enlace text-enlace" : "border-escborde text-texto"
        }`}
    >
        <i
            className={`fa-solid ${icono} ${activo ? "" : "text-rotulo"}`}
            aria-hidden="true"
        ></i>
        <span className="flex flex-col">
            <span className="font-lcd text-xl font-semibold tabular-nums leading-tight">
                {valor}
            </span>
            <span className="text-xs text-rotulo">{etiqueta}</span>
        </span>
    </button>
);
