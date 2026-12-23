import { GRUPOS_ESTADO } from "@/Helpers/filtrosContactos";

const Ficha = ({ activa, onClick, children }) => (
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

/**
 * Filtros de escritorio. Lo marcado en un grupo se suma y los grupos se
 * combinan entre sí; sin nada marcado se ven todos los contactos.
 */
export const CuadroFiltros = ({ lista }) => {
    const { filtros, tipos, alternarEstado, alternarTipo } = lista;

    return (
        <div id="cuadroFiltros" className="px-3 pb-3 flex flex-col gap-2">
            {GRUPOS_ESTADO.map((grupo) => (
                <div key={grupo[0].clave} className="flex flex-wrap gap-1.5">
                    {grupo.map(({ clave, etiqueta }) => (
                        <Ficha
                            key={clave}
                            activa={filtros.estados.includes(clave)}
                            onClick={() => alternarEstado(clave)}
                        >
                            {etiqueta}
                        </Ficha>
                    ))}
                </div>
            ))}
            {tipos.length > 0 && (
                <div className="pt-2 border-t border-escborde flex flex-wrap gap-1.5">
                    {tipos.map(({ id, nombre, color }) => (
                        <Ficha
                            key={id}
                            activa={filtros.tipos.includes(id)}
                            onClick={() => alternarTipo(id)}
                        >
                            <span
                                className={`tinte-tipo w-2 h-2 rounded-full bg-${color}`}
                                aria-hidden="true"
                            />
                            {nombre}
                        </Ficha>
                    ))}
                </div>
            )}
        </div>
    );
};
