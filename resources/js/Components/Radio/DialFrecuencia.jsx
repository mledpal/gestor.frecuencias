import { marcasDial, posicionDial } from "@/Helpers/dial";

const ANCHO = 600;
const ALTO = 64;

/**
 * Dial de sintonía centrado en la frecuencia activa. Los puntos son los demás
 * contactos que caen en el tramo visible. Decorativo: la frecuencia ya se lee
 * a su lado.
 */
export const DialFrecuencia = ({ frecuencia, contactos }) => {
    const centro = Number(frecuencia) || null;
    const x = (mhz) => posicionDial(mhz, centro) * ANCHO;

    const vecinos = centro
        ? [
              ...new Set(
                  (contactos ?? []).map((c) => Number(c.frecuencia?.frecuencia))
              ),
          ].filter((f) => f !== centro && x(f) > 4 && x(f) < ANCHO - 4)
        : [];

    return (
        <svg
            viewBox={`0 0 ${ANCHO} ${ALTO}`}
            className="flex-1 min-w-0 h-16 max-desktop:hidden"
            aria-hidden="true"
        >
            {marcasDial(centro).map(({ mhz, posicion, mayor }) => (
                <g key={posicion}>
                    <path
                        d={`M${posicion * ANCHO} 42v${mayor ? -20 : -10}`}
                        stroke="var(--esc-lcd-off)"
                        strokeWidth="1.5"
                    />
                    {mayor && centro && (
                        <text
                            x={posicion * ANCHO}
                            y="59"
                            textAnchor="middle"
                            fontSize="14"
                            fill="var(--esc-lcd-on)"
                            className="font-lcd"
                        >
                            {mhz.toFixed(1)}
                        </text>
                    )}
                </g>
            ))}
            {vecinos.map((f) => (
                <circle
                    key={f}
                    cx={x(f)}
                    cy="13"
                    r="3.5"
                    fill="var(--esc-lcd-on)"
                />
            ))}
            {centro && (
                <path
                    d={`M${ANCHO / 2} 4V46`}
                    stroke="var(--dial-aguja, #e0a37c)"
                    strokeWidth="2.5"
                />
            )}
        </svg>
    );
};
