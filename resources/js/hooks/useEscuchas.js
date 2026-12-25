import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "@/Components/AppProvider";
import {
    conResumen,
    pedir,
    resumenDe,
    unirPaginas,
} from "@/Helpers/escuchas";

/**
 * Historial de escuchas de un contacto. El componente que lo use debe llevar
 * `key` con el id del contacto, para empezar de cero al cambiar de ficha.
 */
export const useEscuchas = (contactoId) => {
    const { setContactos, setBusqueda, pulsarLed, avisoEscuchas } =
        useContext(AppContext);
    const [escuchas, setEscuchas] = useState(null);
    const [meta, setMeta] = useState(null);
    const [error, setError] = useState(null);
    // Última escucha registrada con el botón, para deshacerla o completarla.
    const [reciente, setReciente] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    // Sube con cada cambio, para que se actualice el mapa de actividad.
    const [version, setVersion] = useState(0);
    const enCurso = useRef(false);
    const montado = useRef(true);

    useEffect(() => {
        montado.current = true;
        return () => {
            montado.current = false;
        };
    }, []);

    const cargar = useCallback(
        async (page = 1) => {
            const { cuerpo } = await pedir(
                route("escuchas", { contacto: contactoId, page })
            );
            if (montado.current) {
                setEscuchas((previas) =>
                    page === 1
                        ? cuerpo.data
                        : unirPaginas(previas ?? [], cuerpo.data)
                );
                setMeta(cuerpo.meta);
            }

            return cuerpo;
        },
        [contactoId]
    );

    useEffect(() => {
        cargar().catch((e) => montado.current && setError(e.message));
    }, [cargar]);

    // Se ha guardado una desde fuera de la ficha (barra de SDR#).
    useEffect(() => {
        if (avisoEscuchas?.contactoId !== contactoId) return;
        cargar()
            .then(() => montado.current && setVersion((v) => v + 1))
            .catch(() => {});
    }, [avisoEscuchas, contactoId, cargar]);

    /** Ejecuta una acción cada vez; un doble clic no la repite. */
    const ejecutar = async (accion) => {
        if (enCurso.current) return;
        enCurso.current = true;
        setOcupado(true);
        setError(null);

        try {
            await accion();
        } catch (e) {
            if (montado.current) setError(e.message);
        } finally {
            enCurso.current = false;
            if (montado.current) setOcupado(false);
        }
    };

    /**
     * Relee el historial y pone al día el resumen de la lista. No se cambia el
     * contacto abierto: reiniciaría el formulario y perdería lo no guardado.
     */
    const refrescar = async () => {
        const resumen = resumenDe(await cargar());
        const actualizar = (lista) => conResumen(lista, contactoId, resumen);

        setContactos(actualizar);
        setBusqueda(actualizar);
        if (montado.current) setVersion((v) => v + 1);
    };

    const oir = () =>
        ejecutar(async () => {
            const { estado, cuerpo } = await pedir(
                route("escucha_crear", { contacto: contactoId }),
                "POST",
                {}
            );
            // 200: toque repetido, el servidor devuelve la que ya estaba.
            setReciente({ escucha: cuerpo, repetida: estado === 200 });
            pulsarLed("tx");
            await refrescar();
        });

    /** Lanza el error de validación para que lo muestre el formulario. */
    const guardar = async (datos, id) => {
        const { cuerpo } = await pedir(
            id
                ? route("escucha_editar", { escucha: id })
                : route("escucha_crear", { contacto: contactoId }),
            "POST",
            datos
        );
        setReciente((r) =>
            r?.escucha.id === cuerpo.id ? { ...r, escucha: cuerpo } : r
        );
        await ejecutar(refrescar);
    };

    const borrar = (id) =>
        ejecutar(async () => {
            await pedir(
                route("escucha_eliminar", { escucha: id }),
                "DELETE"
            );
            setReciente((r) => (r?.escucha.id === id ? null : r));
            await refrescar();
        });

    return {
        escuchas,
        total: meta?.total ?? 0,
        hayMas: !!meta && meta.current_page < meta.last_page,
        error,
        reciente,
        ocupado,
        version,
        oir,
        guardar,
        confirmar: (id) =>
            ejecutar(async () => {
                await pedir(route("escucha_editar", { escucha: id }), "POST", {
                    origen: "manual",
                });
                await refrescar();
            }),
        borrar,
        cargarMas: () => ejecutar(() => cargar(meta.current_page + 1)),
    };
};
