import {
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { AppContext } from "@/Components/AppProvider";
import { conResumen, pedir, resumenDe } from "@/Helpers/escuchas";
import {
    AJUSTES_SDR,
    enFrecuencia,
    escuchaDe,
    pedirSdr,
    sintoniaDe,
    vigilancia,
} from "@/Helpers/sdr";
import { usePreferencia } from "@/hooks/usePreferencia";
import { SdrContext } from "./SdrContext";

const CADA_MS = 1000;
const REINTENTO_MS = 10000;

/**
 * Conexión con SDR#. Va en su propio contexto porque cambia cada segundo y en
 * AppContext repintaría toda la aplicación. Quien detecta y escanea es el
 * plugin; aquí solo se recogen sus detecciones y se guardan.
 */
export const SdrProvider = ({ children }) => {
    const {
        contactos,
        busqueda,
        userDB,
        setContactos,
        setBusqueda,
        setAvisoEscuchas,
    } = useContext(AppContext);
    const [guardados, setGuardados] = usePreferencia("sdr", {});
    const ajustes = useMemo(
        () => ({ ...AJUSTES_SDR, ...guardados }),
        [guardados]
    );
    const [estado, setEstado] = useState(null);
    const [error, setError] = useState(null);
    // Con una búsqueda activa `contactos` son sus resultados: se siguen
    // vigilando los que había antes.
    const [propios, setPropios] = useState(null);

    useEffect(() => {
        if (contactos && !busqueda && userDB)
            setPropios(contactos.filter((c) => c.user_id === userDB.id));
    }, [contactos, busqueda, userDB]);

    const cuenta = userDB && `${window.location.origin}:${userDB.id}`;
    const vigilar = useMemo(
        () => propios && cuenta && vigilancia(propios, ajustes, cuenta),
        [propios, ajustes, cuenta]
    );

    const { clave, puerto } = ajustes;
    const pedirPlugin = useCallback(
        async (ruta, datos) => {
            const nuevo = await pedirSdr({ clave, puerto }, ruta, datos);
            setEstado(nuevo);
            setError(null);

            return nuevo;
        },
        [clave, puerto]
    );

    /** Guarda una escucha y pone al día el resumen y la ficha abierta. */
    const apuntar = useCallback(
        async (contactoId, datos = {}) => {
            const { cuerpo } = await pedir(
                route("escucha_crear", { contacto: contactoId }),
                "POST",
                datos
            );
            const { cuerpo: pagina } = await pedir(
                route("escuchas", { contacto: contactoId })
            );
            const actualizar = (lista) =>
                conResumen(lista, contactoId, resumenDe(pagina));
            setContactos(actualizar);
            setBusqueda(actualizar);
            setAvisoEscuchas({ contactoId });

            return cuerpo;
        },
        [setContactos, setBusqueda, setAvisoEscuchas]
    );

    const retirar = useCallback(
        (uuids) => pedirPlugin("detecciones/retirar", { uuids }),
        [pedirPlugin]
    );

    // Guarda las detecciones de un solo contacto. Las de una frecuencia
    // compartida esperan a que el usuario diga de quién son.
    const noAntesDe = useRef(0);
    const guardarDetecciones = useCallback(
        async (detecciones) => {
            if (Date.now() < noAntesDe.current) return;

            for (const deteccion of detecciones) {
                if (deteccion.cuenta !== cuenta) continue;
                if (deteccion.contactos.length !== 1) continue;

                try {
                    await apuntar(deteccion.contactos[0], escuchaDe(deteccion));
                } catch (e) {
                    // 404: el contacto ya no existe. Con cualquier otro fallo
                    // se queda en SDR# y se reintenta más tarde.
                    if (e.estado !== 404) {
                        noAntesDe.current = Date.now() + REINTENTO_MS;
                        return;
                    }
                }
                await retirar([deteccion.uuid]);
            }
        },
        [cuenta, apuntar, retirar]
    );

    useEffect(() => {
        if (!clave || !vigilar) return;
        let vigente = true;
        let espera;

        const sondear = async () => {
            let siguiente = CADA_MS;
            try {
                let actual = await pedirSdr({ clave, puerto }, "estado");
                // Solo la pestaña a la vista cambia lo que se vigila: así dos
                // cuentas abiertas a la vez no se pisan.
                if (
                    vigente &&
                    (actual.revision !== vigilar.revision ||
                        actual.cuenta !== vigilar.cuenta) &&
                    document.visibilityState === "visible"
                )
                    actual = await pedirSdr(
                        { clave, puerto },
                        "vigilar",
                        vigilar
                    );
                if (!vigente) return;
                setEstado(actual);
                setError(null);
                await guardarDetecciones(actual.detecciones);
            } catch (e) {
                if (!vigente) return;
                setEstado(null);
                setError(e.message);
                siguiente = REINTENTO_MS;
            }
            if (vigente) espera = setTimeout(sondear, siguiente);
        };
        sondear();

        return () => {
            vigente = false;
            clearTimeout(espera);
        };
    }, [clave, puerto, vigilar, guardarDetecciones]);

    const cambiarAjustes = useCallback(
        (cambios) => {
            setGuardados({ ...ajustes, ...cambios });
            if ("clave" in cambios || "puerto" in cambios) {
                setEstado(null);
                setError(null);
            }
        },
        [ajustes, setGuardados]
    );

    const valor = useMemo(
        () => ({
            ajustes,
            cambiarAjustes,
            configurado: !!clave,
            conectado: !!estado,
            estado,
            error,
            propios: propios ?? [],
            sintonizados: estado?.funcionando
                ? enFrecuencia(propios, estado.frecuencia, estado.modo)
                : [],
            porRevisar: (estado?.detecciones ?? []).filter(
                (d) => d.cuenta === cuenta && d.contactos.length > 1
            ),
            sintonizar: (contacto) =>
                pedirPlugin("sintonizar", sintoniaDe(contacto)),
            escanear: (activo) => pedirPlugin("escaner", { activo }),
            saltar: () =>
                pedirPlugin("escaner", { activo: true, saltar: true }),
            apuntar,
            asignar: async (deteccion, contactoId) => {
                await apuntar(contactoId, {
                    ...escuchaDe(deteccion),
                    // El usuario ha dicho quién era.
                    origen: "manual",
                });
                await retirar([deteccion.uuid]);
            },
            descartar: (deteccion) => retirar([deteccion.uuid]),
        }),
        [
            ajustes,
            cambiarAjustes,
            clave,
            estado,
            error,
            propios,
            cuenta,
            pedirPlugin,
            apuntar,
            retirar,
        ]
    );

    return <SdrContext.Provider value={valor}>{children}</SdrContext.Provider>;
};
