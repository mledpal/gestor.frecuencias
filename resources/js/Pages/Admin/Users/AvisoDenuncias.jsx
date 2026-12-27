/** Denuncias sin revisar de un usuario; lleva a la pantalla de denuncias. */
export const AvisoDenuncias = ({ total, onClick }) =>
    total > 0 && (
        <button
            type="button"
            onClick={onClick}
            title="Revisar las denuncias"
            className="px-2 py-1 rounded-md border border-escborde text-xs text-error whitespace-nowrap"
        >
            <i className="fa-solid fa-flag" aria-hidden="true"></i>{" "}
            {total === 1 ? "1 denuncia" : `${total} denuncias`}
        </button>
    );
