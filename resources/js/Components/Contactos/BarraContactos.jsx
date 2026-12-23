import { useState } from "react";
import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { CAMPOS_ORDEN } from "@/Helpers/filtrosContactos";
import { CuadroFiltros } from "./CuadroFiltros";

/** Herramientas de la lista de escritorio: acciones, buscador, filtros y orden. */
export const BarraContactos = ({
    lista,
    buscador,
    busqueda,
    borrarBusqueda,
    nuevoContacto,
    busquedaAvanzada,
    verAyuda,
    enTabla,
    cambiarVista,
    abrirPrimero,
}) => {
    const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
    const { texto, setTexto, orden, setOrden, visibles, todos } = lista;

    const alTeclear = (e) => {
        if (e.key === "Enter") abrirPrimero();
        if (e.key === "Escape") {
            if (texto) setTexto("");
            else e.currentTarget.blur();
        }
    };

    return (
        <div
            name="botones_contactos"
            className="w-full shrink-0 max-h-[70%] overflow-y-auto bg-chasis border-b border-escborde"
        >
            <div className="p-2 flex flex-row items-center gap-1">
                <BotonIcono
                    icono="fa-plus"
                    titulo="Añadir contacto (N)"
                    onClick={nuevoContacto}
                />
                <BotonIcono
                    icono="fa-sliders"
                    titulo="Búsqueda avanzada"
                    activo={!!busqueda}
                    onClick={busquedaAvanzada}
                />
                {busqueda && (
                    <BotonIcono
                        icono="fa-broom"
                        titulo="Borrar la búsqueda avanzada"
                        onClick={borrarBusqueda}
                    />
                )}
                <BotonIcono
                    icono="fa-filter"
                    titulo="Filtros"
                    aria-expanded={filtrosAbiertos}
                    activo={filtrosAbiertos || lista.numFiltros > 0}
                    onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}
                />
                <BotonIcono
                    icono="fa-circle-question"
                    titulo="Ayuda"
                    onClick={verAyuda}
                />
                <span className="grow" />
                <BotonIcono
                    icono={enTabla ? "fa-list" : "fa-table"}
                    titulo={enTabla ? "Ver como lista" : "Ver como tabla"}
                    onClick={cambiarVista}
                />
            </div>

            <div className="px-3 pb-2 relative">
                <i
                    className="fa-solid fa-magnifying-glass absolute left-6 top-3 text-sm text-rotulo pointer-events-none"
                    aria-hidden="true"
                ></i>
                <input
                    ref={buscador}
                    id="buscador_contactos"
                    type="text"
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    onKeyDown={alTeclear}
                    placeholder="Frecuencia, nombre o localidad"
                    aria-label="Buscar en la lista"
                    title="Buscar en la lista (/)"
                    autoComplete="off"
                    className="w-full h-10 pl-9 pr-9 rounded-md border border-escborde bg-campo text-campotexto text-sm placeholder:text-rotulo focus:border-enlace focus:ring-enlace"
                />
                {texto && (
                    <button
                        type="button"
                        aria-label="Vaciar el buscador"
                        className="absolute right-3 top-0 w-10 h-10 text-rotulo hover:text-texto"
                        onClick={() => {
                            setTexto("");
                            buscador.current?.focus();
                        }}
                    >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                )}
            </div>

            {filtrosAbiertos && <CuadroFiltros lista={lista} />}

            <div className="pl-4 pr-3 pb-2 flex items-center gap-2 text-xs text-rotulo">
                <span className="tabular-nums" aria-live="polite">
                    {visibles.length === todos.length
                        ? `${todos.length} contactos`
                        : `${visibles.length} de ${todos.length}`}
                </span>
                {lista.hayFiltro && (
                    <button
                        type="button"
                        className="enlace"
                        onClick={lista.verTodos}
                    >
                        Ver todos
                    </button>
                )}
                <span className="grow" />
                <select
                    aria-label="Ordenar por"
                    value={orden.campo}
                    onChange={(e) =>
                        setOrden({ ...orden, campo: e.target.value })
                    }
                    className="h-8 py-0 pl-2 pr-7 rounded-md border border-escborde bg-campo text-campotexto text-xs"
                >
                    {Object.entries(CAMPOS_ORDEN).map(([campo, nombre]) => (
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
            </div>
        </div>
    );
};
