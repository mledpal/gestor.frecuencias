import { useId } from "react";

const INICIO_MHZ = 144;
const PASO_MHZ = 0.05;
const MARCAS = 40;
const ANCHO = 900;
const ALTO = 110;
const MARGEN = 24;

const posicion = (mhz) =>
    MARGEN +
    ((mhz - INICIO_MHZ) / (MARCAS * PASO_MHZ)) * (ANCHO - 2 * MARGEN);

const anclaje = (i) => (i === 0 ? "start" : i === MARCAS ? "end" : "middle");

/** Dial de sintonía de la banda de 2 m. Decorativo. */
export const Dial = () => (
    <div className="acceso-dial" aria-hidden="true">
        <svg viewBox={`0 0 ${ANCHO} ${ALTO}`}>
            {Array.from({ length: MARCAS + 1 }, (_, i) => {
                const mhz = INICIO_MHZ + i * PASO_MHZ;
                const x = posicion(mhz);
                const alto = i % 10 === 0 ? 28 : i % 5 === 0 ? 19 : 11;

                return (
                    <g key={i}>
                        <path d={`M${x} ${ALTO - 32}v${-alto}`} />
                        {i % 10 === 0 && (
                            <text x={x} y={ALTO - 10} textAnchor={anclaje(i)}>
                                {mhz.toFixed(1)}
                            </text>
                        )}
                    </g>
                );
            })}
            <path
                className="acceso-aguja"
                d={`M${posicion(145.5)} 12V${ALTO - 26}`}
            />
        </svg>
    </div>
);

/** Mando giratorio metálico. Decorativo. */
export const Mando = ({ tamano }) => {
    const id = useId();

    return (
        <svg
            className="acceso-mando"
            width={tamano}
            height={tamano}
            viewBox="0 0 100 100"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" className="mando-luz" />
                    <stop offset=".5" className="mando-sombra" />
                    <stop offset="1" className="mando-medio" />
                </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="49" className="mando-base" />
            <circle cx="50" cy="50" r="45" fill={`url(#${id})`} />
            <circle cx="50" cy="50" r="33" className="mando-aro" />
            <path d="M50 9v14" className="mando-marca" />
        </svg>
    );
};

const TECLAS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "ENT"];

/** Teclado numérico del frontal. Decorativo. */
export const Teclado = () => (
    <div className="acceso-teclado" aria-hidden="true">
        {TECLAS.map((tecla) => (
            <span key={tecla}>{tecla}</span>
        ))}
    </div>
);

const ALTURAS_TORRE = [400, 480, 560, 640, 720, 800];
const semiancho = (y) => ((y - 330) * 70) / 570;

/** Antena emitiendo. Decorativo. */
export const Torre = () => (
    <div className="acceso-torre" aria-hidden="true">
        <svg viewBox="0 0 720 900" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 9 }, (_, i) => (
                <circle
                    key={i}
                    cx="360"
                    cy="264"
                    r={50 + i * 52}
                    className="torre-onda"
                    strokeOpacity={0.6 - i * 0.055}
                />
            ))}
            <path
                strokeWidth="3"
                d="M360 330L290 900M360 330L430 900M360 330V270"
            />
            {ALTURAS_TORRE.map((y) => {
                const arriba = semiancho(y);
                const abajo = semiancho(y + 80);

                return (
                    <path
                        key={y}
                        strokeWidth="1.8"
                        d={`M${360 - arriba} ${y}H${360 + arriba}M${360 - arriba} ${y}L${360 + abajo} ${y + 80}M${360 + arriba} ${y}L${360 - abajo} ${y + 80}`}
                    />
                );
            })}
            <circle cx="360" cy="264" r="8" className="torre-luz" />
        </svg>
    </div>
);
