import { useMemo, useState } from "react";
import { alternar } from "@/Helpers/filtrosContactos";
import {
    ORDEN_USUARIOS,
    empiezaDescendente,
    filtrarUsuarios,
    ordenarUsuarios,
} from "@/Helpers/filtrosUsuarios";
import { usePreferencia } from "./usePreferencia";

/** Búsqueda, filtros y orden de la administración de usuarios. */
export const useListaUsuarios = (todos) => {
    const [texto, setTexto] = useState("");
    const [filtros, setFiltros] = useState([]);
    const [orden, setOrden] = usePreferencia("ordenUsuarios", ORDEN_USUARIOS);

    const visibles = useMemo(
        () => ordenarUsuarios(filtrarUsuarios(todos, filtros, texto), orden),
        [todos, filtros, texto, orden]
    );

    return {
        todos,
        visibles,
        texto,
        setTexto,
        filtros,
        hayFiltro: filtros.length > 0 || texto.trim() !== "",
        alternarFiltro: (clave) => setFiltros(alternar(filtros, clave)),
        verTodos: () => {
            setTexto("");
            setFiltros([]);
        },
        orden,
        // Al cambiar de campo se empieza por su sentido más útil.
        setOrden: (nuevo) =>
            setOrden(
                nuevo.campo === orden.campo
                    ? nuevo
                    : {
                          campo: nuevo.campo,
                          descendente: empiezaDescendente(nuevo.campo),
                      }
            ),
        ordenarPor: (campo) =>
            setOrden({
                campo,
                descendente:
                    orden.campo === campo
                        ? !orden.descendente
                        : empiezaDescendente(campo),
            }),
    };
};
