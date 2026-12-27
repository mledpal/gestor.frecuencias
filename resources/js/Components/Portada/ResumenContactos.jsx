import { Cifra } from "@/Components/Cifra/Cifra";

/** Totales de la portada; cada uno filtra la lista, el mapa y el espectro. */
export const ResumenContactos = ({ lista }) => {
    const { todos, filtros, hayFiltro, alternarEstado, verTodos } = lista;

    const cifras = [
        ["favorito", "fa-heart", "Favoritos", (c) => c.favorito],
        ["privado", "fa-lock", "Privados", (c) => c.privado],
        [
            "nocomprobado",
            "fa-circle-question",
            "Sin comprobar",
            (c) => !c.comprobado,
        ],
    ];

    return (
        <div
            role="group"
            aria-label="Resumen de contactos"
            className="shrink-0 flex flex-wrap gap-2"
        >
            <Cifra
                icono="fa-tower-broadcast"
                etiqueta="Todos"
                valor={todos.length}
                activo={!hayFiltro}
                onClick={verTodos}
            />
            {cifras.map(([clave, icono, etiqueta, cumple]) => (
                <Cifra
                    key={clave}
                    icono={icono}
                    etiqueta={etiqueta}
                    valor={todos.filter(cumple).length}
                    activo={filtros.estados.includes(clave)}
                    onClick={() => alternarEstado(clave)}
                />
            ))}
        </div>
    );
};
