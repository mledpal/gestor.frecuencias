import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

/**
 * Loader único de Google Maps reutilizado por todos los componentes de mapa.
 * La API key se lee de la variable de entorno VITE_GOOGLE_MAPS_API_KEY
 * (definida en el .env), nunca hardcodeada en el código.
 */
setOptions({
    key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "",
    v: "weekly",
});

export const googleMapsLoader = {
    /** Carga las librerías que usan los mapas y deja listo `google.maps`. */
    load: () =>
        Promise.all(
            ["core", "maps", "marker"].map((libreria) => importLibrary(libreria))
        ),
};
