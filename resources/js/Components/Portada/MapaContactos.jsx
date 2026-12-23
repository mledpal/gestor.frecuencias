import { useEffect, useMemo, useRef, useState } from "react";
import { googleMapsLoader } from "@/Helpers/googleMapsLoader";
import { puntosMapa } from "@/Helpers/puntosMapa";

const ESPANA = { lat: 40.4168, lng: -3.7038 };
const ZOOM_MAXIMO_INICIAL = 12;

const temaOscuro = () =>
    getComputedStyle(document.documentElement).colorScheme.includes("dark");

/** Color ya resuelto: los marcadores no entienden variables CSS. */
const colorMarcador = (contactos) => {
    const color = contactos[0].tipo?.color;
    const mismoTipo = contactos.every((c) => c.tipo_id === contactos[0].tipo_id);

    return (
        (mismoTipo &&
            color &&
            getComputedStyle(document.documentElement)
                .getPropertyValue(`--color-${color}`)
                .trim()) ||
        "#5b6770"
    );
};

/** Lista de los contactos de un punto. Con nodos, nunca con HTML: los
    nombres los escriben los usuarios. */
const listaDelPunto = (contactos, abrir) => {
    const lista = document.createElement("div");
    lista.style.cssText =
        "display:flex;flex-direction:column;min-width:200px;color:#1f2937;font-size:13px";

    contactos.forEach((contacto) => {
        const boton = document.createElement("button");
        const frecuencia = document.createElement("strong");

        boton.type = "button";
        boton.style.cssText = "padding:6px 4px;text-align:left";
        frecuencia.textContent = contacto.frecuencia?.frecuencia;
        boton.append(frecuencia, ` ${contacto.nombre}`);
        boton.addEventListener("click", () => abrir(contacto));
        lista.append(boton);
    });

    return lista;
};

/**
 * Mapa de la portada. El mapa se crea una sola vez (cada creación cuenta como
 * una carga facturable de Google Maps) y luego solo cambian los marcadores.
 */
export const MapaContactos = ({ contactos, abrirContacto, visible }) => {
    const contenedor = useRef(null);
    const mapa = useRef(null);
    const globo = useRef(null);
    const encuadre = useRef(null);
    const abrir = useRef(abrirContacto);
    const [estado, setEstado] = useState("cargando");

    const puntos = useMemo(() => puntosMapa(contactos), [contactos]);
    const ubicados = puntos.reduce((n, p) => n + p.contactos.length, 0);

    useEffect(() => {
        abrir.current = abrirContacto;
    });

    useEffect(() => {
        let activo = true;

        // Google avisa por aquí si rechaza la clave; la carga no falla.
        window.gm_authFailure = () => activo && setEstado("error");

        googleMapsLoader
            .load()
            .then(() => {
                if (!activo) return;

                mapa.current = new google.maps.Map(contenedor.current, {
                    center: ESPANA,
                    zoom: 6,
                    colorScheme: temaOscuro() ? "DARK" : "LIGHT",
                    streetViewControl: false,
                    mapTypeControl: false,
                });
                globo.current = new google.maps.InfoWindow();
                setEstado((previo) => (previo === "error" ? previo : "listo"));
            })
            .catch(() => activo && setEstado("error"));

        return () => {
            activo = false;
        };
    }, []);

    useEffect(() => {
        if (estado !== "listo") return;

        const alPulsar = (contacto) => {
            globo.current.close();
            abrir.current(contacto);
        };

        const marcadores = puntos.map(({ lat, lng, contactos: suyos }) => {
            const varios = suyos.length > 1;
            const titulo = varios
                ? `${suyos.length} contactos en ${
                      suyos[0].localizacion.localidad ?? "este punto"
                  }`
                : `${suyos[0].frecuencia?.frecuencia} ${suyos[0].nombre}`;
            const marcador = new google.maps.Marker({
                map: mapa.current,
                position: { lat, lng },
                title: titulo,
                label: varios
                    ? {
                          text: String(suyos.length),
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: "600",
                      }
                    : undefined,
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: varios ? 13 : 8,
                    fillColor: colorMarcador(suyos),
                    fillOpacity: 1,
                    strokeColor: "#fff",
                    strokeWeight: 1.5,
                },
            });

            marcador.addListener("click", () => {
                if (!varios) return alPulsar(suyos[0]);

                const cabecera = document.createElement("strong");
                cabecera.style.color = "#1f2937";
                cabecera.textContent = titulo;
                globo.current.setHeaderContent(cabecera);
                globo.current.setContent(listaDelPunto(suyos, alPulsar));
                globo.current.open({ anchor: marcador, map: mapa.current });
            });

            return marcador;
        });

        return () => {
            globo.current.close();
            marcadores.forEach((marcador) => marcador.setMap(null));
        };
    }, [estado, puntos]);

    // Encuadra solo cuando cambian los puntos y el mapa se ve: así, al cerrar
    // una ficha, se conserva la zona que se estaba mirando.
    useEffect(() => {
        if (estado !== "listo" || !visible || !puntos.length) return;

        const clave = puntos
            .map((p) => p.clave)
            .sort()
            .join("|");
        if (clave === encuadre.current) return;
        encuadre.current = clave;

        const limites = new google.maps.LatLngBounds();
        puntos.forEach(({ lat, lng }) => limites.extend({ lat, lng }));

        mapa.current.setOptions({ maxZoom: ZOOM_MAXIMO_INICIAL });
        mapa.current.fitBounds(limites, 48);
        google.maps.event.addListenerOnce(mapa.current, "idle", () =>
            mapa.current.setOptions({ maxZoom: null })
        );
    }, [estado, puntos, visible]);

    return (
        <section
            aria-label="Mapa de contactos"
            className="relative flex-1 min-h-[220px] rounded-md border border-escborde bg-panel overflow-hidden"
        >
            <div
                ref={contenedor}
                className={`w-full h-full ${
                    estado === "error" ? "invisible" : ""
                }`}
            />
            {estado === "error" ? (
                <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-rotulo">
                    No se ha podido cargar el mapa. Puedes seguir usando la
                    lista y el espectro.
                </p>
            ) : (
                <p className="absolute left-3 top-3 px-3 py-1.5 rounded-md border border-escborde bg-panel text-xs text-texto pointer-events-none">
                    {ubicados} de {contactos.length} con ubicación
                </p>
            )}
        </section>
    );
};
