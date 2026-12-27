/** Desplegable con los campos `{clave: nombre}` y botón de sentido. */
export const SelectorOrden = ({ campos, orden, setOrden }) => (
    <>
        <select
            aria-label="Ordenar por"
            value={orden.campo}
            onChange={(e) => setOrden({ ...orden, campo: e.target.value })}
            className="h-8 py-0 pl-2 pr-7 rounded-md border border-escborde bg-campo text-campotexto text-xs"
        >
            {Object.entries(campos).map(([campo, nombre]) => (
                <option key={campo} value={campo}>
                    {nombre}
                </option>
            ))}
        </select>
        <button
            type="button"
            className="w-8 h-8 rounded-md border border-escborde hover:text-texto"
            aria-label={
                orden.descendente
                    ? "Orden descendente; cambiar a ascendente"
                    : "Orden ascendente; cambiar a descendente"
            }
            onClick={() =>
                setOrden({ ...orden, descendente: !orden.descendente })
            }
        >
            <i
                className={`fa-solid ${
                    orden.descendente
                        ? "fa-arrow-down-wide-short"
                        : "fa-arrow-up-short-wide"
                }`}
                aria-hidden="true"
            ></i>
        </button>
    </>
);
