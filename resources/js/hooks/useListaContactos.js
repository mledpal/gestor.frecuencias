import { useContext, useDeferredValue, useMemo, useState } from "react";
import { AppContext } from "@/Components/AppProvider";
import {
    FILTROS_VACIOS,
    ORDEN_INICIAL,
    alternar,
    contarFiltros,
    filtrarContactos,
    ordenarContactos,
    tiposPresentes,
} from "@/Helpers/filtrosContactos";
import { usePreferencia } from "./usePreferencia";

const SIN_CONTACTOS = [];

/**
 * Contactos de la pantalla de escritorio: búsqueda instantánea, filtros y
 * orden. La lista, el mapa y el espectro parten del mismo resultado.
 */
export const useListaContactos = () => {
    const { contactos, busqueda } = useContext(AppContext);
    const todos = busqueda ?? contactos ?? SIN_CONTACTOS;

    const [texto, setTexto] = useState("");
    const textoDiferido = useDeferredValue(texto);
    const [filtros, setFiltros] = usePreferencia(
        "filtrosEscritorio",
        FILTROS_VACIOS
    );
    const [orden, setOrden] = usePreferencia("ordenContactos", ORDEN_INICIAL);

    const visibles = useMemo(
        () =>
            ordenarContactos(
                filtrarContactos(todos, filtros, textoDiferido),
                orden
            ),
        [todos, filtros, textoDiferido, orden]
    );

    const tipos = useMemo(() => tiposPresentes(todos), [todos]);

    return {
        todos,
        visibles,
        tipos,
        cargando: !busqueda && contactos === null,
        texto,
        setTexto,
        filtros,
        numFiltros: contarFiltros(filtros),
        hayFiltro: contarFiltros(filtros) > 0 || texto.trim() !== "",
        alternarEstado: (clave) =>
            setFiltros({
                ...filtros,
                estados: alternar(filtros.estados, clave),
            }),
        alternarTipo: (id) =>
            setFiltros({ ...filtros, tipos: alternar(filtros.tipos, id) }),
        verTodos: () => {
            setTexto("");
            setFiltros(FILTROS_VACIOS);
        },
        orden,
        setOrden,
        ordenarPor: (campo) =>
            setOrden({
                campo,
                descendente: orden.campo === campo && !orden.descendente,
            }),
    };
};
