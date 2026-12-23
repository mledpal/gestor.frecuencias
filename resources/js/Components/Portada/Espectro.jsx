import { useEffect, useMemo, useRef, useState } from "react";
import {
    BANDAS,
    agruparSenales,
    bandasConContactos,
    encajarRango,
    marcasEje,
    mhzDe,
    rangoDeBanda,
    rangoDeContactos,
    zoomRango,
} from "@/Helpers/espectro";
import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { colorTipo } from "./colorTipo";

const ARRASTRE_MINIMO = 4;

const pct = (n) => `${n * 100}%`;

const describir = ({ desde, hasta, contactos }) => {
    if (contactos.length === 1) {
        const [c] = contactos;
        return [`${c.frecuencia.frecuencia} MHz`, c.nombre, c.localizacion?.localidad]
            .filter(Boolean)
            .join(" · ");
    }

    return desde === hasta
        ? `${contactos[0].frecuencia.frecuencia} MHz · ${contactos.length} contactos`
        : `${contactos[0].frecuencia.frecuencia} – ${
              contactos.at(-1).frecuencia.frecuencia
          } MHz · ${contactos.length} contactos`;
};

/**
 * Espectro con los contactos en su frecuencia. La rueda amplía, arrastrar
 * desplaza y pulsar una señal abre el contacto o acerca el grupo.
 */
export const Espectro = ({
    todos,
    contactos,
    abrirContacto,
    verFrecuencia,
}) => {
    const zona = useRef(null);
    const arrastre = useRef(null);
    const [ancho, setAncho] = useState(1000);
    const [rangoElegido, setRango] = useState(null);
    const [senalada, setSenalada] = useState(null);

    // El eje depende de todos los contactos, no de los filtrados: así las
    // señales no cambian de sitio al filtrar.
    const limites = useMemo(() => rangoDeContactos(todos), [todos]);
    const bandas = useMemo(() => bandasConContactos(todos), [todos]);
    const rango = rangoElegido ? encajarRango(rangoElegido, limites) : limites;
    const { desde, hasta } = rango;

    const senales = useMemo(
        () => agruparSenales(contactos, { desde, hasta }, ancho),
        [contactos, desde, hasta, ancho]
    );

    const ampliar = (factor, ancla = 0.5) =>
        setRango(zoomRango(rango, factor, ancla, limites));

    const ampliarActual = useRef(ampliar);
    useEffect(() => {
        ampliarActual.current = ampliar;
    });

    useEffect(() => {
        const elemento = zona.current;
        const observador = new ResizeObserver(([{ contentRect }]) => {
            // Oculta la portada mide 0: se conserva el último ancho.
            if (contentRect.width) setAncho(contentRect.width);
        });
        // React registra onWheel como pasivo y no deja evitar el scroll.
        const alGirar = (e) => {
            e.preventDefault();
            const caja = elemento.getBoundingClientRect();
            ampliarActual.current(
                e.deltaY > 0 ? 1.25 : 0.8,
                (e.clientX - caja.left) / caja.width
            );
        };

        observador.observe(elemento);
        elemento.addEventListener("wheel", alGirar, { passive: false });
        return () => {
            observador.disconnect();
            elemento.removeEventListener("wheel", alGirar);
        };
    }, []);

    const alPulsar = (e) => {
        if (e.button !== 0) return;
        arrastre.current = { x: e.clientX, rango, movido: false };
    };

    const alMover = (e) => {
        const inicio = arrastre.current;
        if (!inicio) return;
        // Se soltó el botón fuera antes de llegar a capturar el puntero.
        if (!e.buttons) {
            arrastre.current = null;
            return;
        }

        const px = e.clientX - inicio.x;
        if (!inicio.movido && Math.abs(px) < ARRASTRE_MINIMO) return;
        if (!inicio.movido) {
            inicio.movido = true;
            zona.current.setPointerCapture(e.pointerId);
        }

        const mhz = (px / ancho) * (inicio.rango.hasta - inicio.rango.desde);
        setRango({
            desde: inicio.rango.desde - mhz,
            hasta: inicio.rango.hasta - mhz,
        });
    };

    const alSoltar = () => {
        arrastre.current = null;
    };

    const elegirSenal = (senal) => {
        setSenalada(null);
        if (senal.contactos.length === 1) abrirContacto(senal.contactos[0]);
        else if (senal.desde === senal.hasta)
            verFrecuencia(senal.contactos[0].frecuencia.frecuencia);
        else {
            const margen = (senal.hasta - senal.desde) * 0.3;
            setRango({
                desde: senal.desde - margen,
                hasta: senal.hasta + margen,
            });
        }
    };

    const claseBanda = (activa) =>
        `h-8 px-3 rounded-md border text-xs font-medium ${
            activa
                ? "tecla border-enlace text-enlace"
                : "border-transparent text-rotulo hover:border-escborde hover:text-texto"
        }`;

    const enPantalla = senales.reduce((n, s) => n + s.contactos.length, 0);

    return (
        <section aria-label="Espectro de frecuencias" className="shrink-0">
            <div className="flex flex-wrap items-center gap-1 mb-2">
                <button
                    type="button"
                    className={claseBanda(!rangoElegido)}
                    aria-pressed={!rangoElegido}
                    onClick={() => setRango(null)}
                >
                    Todo
                </button>
                {bandas.map((banda) => {
                    const suyo = rangoDeBanda(banda);
                    const activa =
                        rangoElegido?.desde === suyo.desde &&
                        rangoElegido?.hasta === suyo.hasta;

                    return (
                        <button
                            type="button"
                            key={banda.nombre}
                            className={claseBanda(activa)}
                            aria-pressed={activa}
                            onClick={() => setRango(suyo)}
                        >
                            {banda.nombre}
                        </button>
                    );
                })}
                <span className="grow" />
                <BotonIcono
                    icono="fa-magnifying-glass-minus"
                    titulo="Alejar el espectro"
                    onClick={() => ampliar(1.6)}
                />
                <BotonIcono
                    icono="fa-magnifying-glass-plus"
                    titulo="Ampliar el espectro"
                    onClick={() => ampliar(0.625)}
                />
            </div>

            <div className="lcd px-3 pt-2 pb-1 select-none">
                <p className="h-5 truncate text-sm font-lcd tabular-nums">
                    {senalada
                        ? describir(senalada)
                        : `${enPantalla} ${
                              enPantalla === 1 ? "contacto" : "contactos"
                          } en este tramo`}
                </p>
                <div
                    ref={zona}
                    className="relative h-32 overflow-hidden touch-none cursor-grab active:cursor-grabbing"
                    onPointerDown={alPulsar}
                    onPointerMove={alMover}
                    onPointerUp={alSoltar}
                    onPointerCancel={alSoltar}
                >
                    {BANDAS.map((banda) => {
                        const inicio = Math.max(banda.desde, desde);
                        const fin = Math.min(banda.hasta, hasta);
                        const parte = (fin - inicio) / (hasta - desde);
                        if (parte <= 0) return null;

                        return (
                            <span
                                key={banda.nombre}
                                className="absolute top-0 bottom-6 border-x border-lcdoff/50 bg-lcdoff/10 pl-1 text-[.7rem] text-lcd/80 whitespace-nowrap overflow-hidden"
                                style={{
                                    left: pct((inicio - desde) / (hasta - desde)),
                                    width: pct(parte),
                                }}
                            >
                                {parte * ancho > 36 && banda.nombre}
                            </span>
                        );
                    })}
                    <span className="absolute inset-x-0 bottom-6 border-t border-lcdoff" />
                    {marcasEje(rango, ancho).map(({ etiqueta, posicion }) => (
                        <span
                            key={etiqueta}
                            className="absolute bottom-0 h-6 pt-1.5 -translate-x-1/2 text-xs font-lcd tabular-nums"
                            style={{ left: pct(posicion) }}
                        >
                            <span className="absolute left-1/2 top-0 h-1.5 border-l border-lcdoff" />
                            {/* En los bordes el número saldría cortado. */}
                            {posicion * ancho > 16 &&
                                (1 - posicion) * ancho > 16 &&
                                etiqueta}
                        </span>
                    ))}
                    {senales.map((senal) => {
                        const n = senal.contactos.length;
                        const { tipo, tipo_id } = senal.contactos[0];
                        const mismoTipo = senal.contactos.every(
                            (c) => c.tipo_id === tipo_id
                        );

                        return (
                            // Fuera del tabulador: con teclado los mismos
                            // contactos se recorren en la lista.
                            <button
                                type="button"
                                key={mhzDe(senal.contactos[0])}
                                tabIndex={-1}
                                aria-label={describir(senal)}
                                className="absolute top-5 bottom-6 w-[9px] -translate-x-1/2 flex items-end justify-center opacity-85 hover:opacity-100"
                                style={{ left: pct(senal.posicion) }}
                                onPointerEnter={() => setSenalada(senal)}
                                onPointerLeave={() => setSenalada(null)}
                                onClick={() => elegirSenal(senal)}
                            >
                                <span
                                    className="w-[3px] rounded-t-sm"
                                    style={{
                                        height: `${Math.min(
                                            100,
                                            35 + 18 * Math.log2(n)
                                        )}%`,
                                        background: colorTipo(
                                            mismoTipo ? tipo : null
                                        ),
                                    }}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};
