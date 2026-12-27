import { Cifra } from "@/Components/Cifra/Cifra";
import { contarPorFiltro } from "@/Helpers/filtrosUsuarios";

const CIFRAS = {
    altasMes: ["fa-user-plus", "Altas de este mes"],
    semana: ["fa-signal", "Activos en 7 días"],
    inactivo3m: ["fa-moon", "Más de 3 meses sin entrar"],
};

/** Totales de usuarios; cada uno filtra el listado. */
export const ResumenUsuarios = ({ lista }) => {
    const { todos, filtros, hayFiltro, alternarFiltro, verTodos } = lista;
    const totales = contarPorFiltro(todos, Object.keys(CIFRAS));

    return (
        <div
            role="group"
            aria-label="Resumen de usuarios"
            className="mx-4 flex flex-wrap gap-2"
        >
            <Cifra
                icono="fa-users"
                etiqueta="Todos"
                valor={todos.length}
                activo={!hayFiltro}
                onClick={verTodos}
            />
            {Object.entries(CIFRAS).map(([clave, [icono, etiqueta]]) => (
                <Cifra
                    key={clave}
                    icono={icono}
                    etiqueta={etiqueta}
                    valor={totales[clave]}
                    activo={filtros.includes(clave)}
                    onClick={() => alternarFiltro(clave)}
                />
            ))}
        </div>
    );
};
