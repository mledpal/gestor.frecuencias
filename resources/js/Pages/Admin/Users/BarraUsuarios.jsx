import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { Ficha } from "@/Components/Ficha/Ficha";
import { SelectorOrden } from "@/Components/Orden/SelectorOrden";
import { CAMPOS_USUARIO, GRUPOS_USUARIO } from "@/Helpers/filtrosUsuarios";

/** Buscador, filtros, recuento y orden. Sin `cambiarVista` no hay tabla. */
export const BarraUsuarios = ({ lista, enTabla, cambiarVista, acciones }) => {
    const { texto, setTexto, filtros, visibles, todos } = lista;

    return (
        <div className="mx-4 p-3 rounded-lg border border-escborde bg-panel flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <input
                    type="search"
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder="Nombre, indicativo, correo, localidad o IP"
                    aria-label="Buscar usuarios"
                    autoComplete="off"
                    className="grow min-w-0 h-10 px-3 rounded-md border border-escborde bg-campo text-campotexto text-sm placeholder:text-rotulo focus:border-enlace focus:ring-enlace"
                />
                {acciones}
                {cambiarVista && (
                    <BotonIcono
                        icono={enTabla ? "fa-grip" : "fa-table"}
                        titulo={
                            enTabla ? "Ver como tarjetas" : "Ver como tabla"
                        }
                        onClick={cambiarVista}
                    />
                )}
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2">
                {GRUPOS_USUARIO.map((grupo) => (
                    <div
                        key={grupo[0].clave}
                        className="flex flex-wrap gap-1.5"
                    >
                        {grupo.map(({ clave, etiqueta }) => (
                            <Ficha
                                key={clave}
                                activa={filtros.includes(clave)}
                                onClick={() => lista.alternarFiltro(clave)}
                            >
                                {etiqueta}
                            </Ficha>
                        ))}
                    </div>
                ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-rotulo">
                <span className="tabular-nums" aria-live="polite">
                    {visibles.length === todos.length
                        ? `${todos.length} usuarios`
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
                <SelectorOrden
                    campos={CAMPOS_USUARIO}
                    orden={lista.orden}
                    setOrden={lista.setOrden}
                />
            </div>
        </div>
    );
};
