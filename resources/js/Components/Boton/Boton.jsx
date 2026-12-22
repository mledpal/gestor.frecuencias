/**
 * Botón base de los formularios. Sustituye al Button de
 * @material-tailwind/react, que no es compatible con React 19.
 */
export const Boton = ({ className = "", children, ...props }) => (
    <button
        type="button"
        className={`align-middle select-none font-sans font-bold text-center uppercase text-xs rounded-lg transition-all disabled:opacity-50 disabled:pointer-events-none ${className}`}
        {...props}
    >
        {children}
    </button>
);
