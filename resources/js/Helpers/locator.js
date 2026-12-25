/**
 * Locator Maidenhead, distancia y rumbo entre dos puntos "latitud, longitud".
 * Mismas reglas que App\Support\Locator y Locator.kt en la app Android.
 */
const RADIO_TIERRA_KM = 6371;
const RUMBOS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

const radianes = (grados) => (grados * Math.PI) / 180;

/** { lat, lng } o null si no son coordenadas válidas. */
export const leerGps = (gps) => {
    const partes = (gps ?? "").split(",").map((p) => p.trim());
    if (partes.length !== 2 || partes.includes("")) return null;

    const [lat, lng] = partes.map(Number);
    if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) return null;

    return { lat, lng };
};

/** Locator de 6 caracteres, como "IM88ec". */
export const locator = ({ lat, lng }) => {
    // El polo norte y el antimeridiano caen en la última cuadrícula.
    const lon = Math.min(lng + 180, 359.999999);
    const la = Math.min(lat + 90, 179.999999);
    const letra = (n, base) => String.fromCharCode(base + Math.floor(n));

    return [
        letra(lon / 20, 65),
        letra(la / 10, 65),
        Math.floor((lon % 20) / 2),
        Math.floor(la % 10),
        letra((lon % 2) * 12, 97),
        letra((la % 1) * 24, 97),
    ].join("");
};

export const distanciaKm = (a, b) => {
    const dLat = radianes(b.lat - a.lat);
    const dLng = radianes(b.lng - a.lng);
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(radianes(a.lat)) *
            Math.cos(radianes(b.lat)) *
            Math.sin(dLng / 2) ** 2;

    return 2 * RADIO_TIERRA_KM * Math.asin(Math.min(1, Math.sqrt(h)));
};

/** Rumbo inicial de `a` hacia `b`, en grados enteros (0 = norte). */
export const rumbo = (a, b) => {
    const dLng = radianes(b.lng - a.lng);
    const [latA, latB] = [radianes(a.lat), radianes(b.lat)];
    const y = Math.sin(dLng) * Math.cos(latB);
    const x =
        Math.cos(latA) * Math.sin(latB) -
        Math.sin(latA) * Math.cos(latB) * Math.cos(dLng);

    return Math.round((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

export const cardinal = (grados) => RUMBOS[Math.round(grados / 45) % 8];

/** "850 m", "4,2 km" o "1.234 km". */
export const formatearDistancia = (km) => {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    if (km < 10) return `${km.toFixed(1).replace(".", ",")} km`;

    return `${String(Math.round(km)).replace(/\B(?=(\d{3})+$)/g, ".")} km`;
};

/**
 * Datos de posición de un contacto; `distancia` y `rumbo` son null si no se
 * sabe desde dónde medir o es el mismo sitio.
 */
export const posicionDe = (gpsContacto, gpsPropio) => {
    const destino = leerGps(gpsContacto);
    if (!destino) return null;

    const origen = leerGps(gpsPropio);
    const km = origen && distanciaKm(origen, destino);
    const grados = km >= 0.01 ? rumbo(origen, destino) : null;

    return {
        locator: locator(destino),
        distancia: origen ? formatearDistancia(km) : null,
        rumbo: grados === null ? null : `${grados}° ${cardinal(grados)}`,
    };
};
