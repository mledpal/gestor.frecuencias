/** Cabecera de tabla que ordena por su columna al pulsarla. */
export const CabeceraOrden = ({ campo, etiqueta, orden, ordenarPor }) => {
    const activa = orden.campo === campo;

    return (
        <th
            scope="col"
            aria-sort={
                !activa
                    ? undefined
                    : orden.descendente
                      ? "descending"
                      : "ascending"
            }
            className="font-medium"
        >
            <button
                type="button"
                onClick={() => ordenarPor(campo)}
                className={`w-full px-4 py-3 flex items-center gap-2 hover:text-texto ${
                    activa ? "text-texto" : ""
                }`}
            >
                {etiqueta}
                <i
                    className={`fa-solid text-xs ${
                        orden.descendente ? "fa-chevron-down" : "fa-chevron-up"
                    } ${activa ? "" : "invisible"}`}
                    aria-hidden="true"
                ></i>
            </button>
        </th>
    );
};
