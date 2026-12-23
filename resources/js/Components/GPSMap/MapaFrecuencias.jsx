import React, { useEffect, useRef } from "react";
import { googleMapsLoader } from "../../Helpers/googleMapsLoader";

/**
 * Contenido del globo, una línea por dato y la primera (la frecuencia) en
 * negrita. Con nodos de texto, nunca con HTML: los datos los escriben los
 * usuarios y los ve quien administra.
 */
const contenidoGlobo = ([frecuencia, ...lineas]) => {
    const globo = document.createElement("div");
    globo.style.cssText = "color:#1f2937;font-size:13px;line-height:1.4";

    const agregar = (etiqueta, texto) => {
        if (!texto) return;
        const linea = document.createElement(etiqueta);
        linea.style.display = "block";
        linea.textContent = texto;
        globo.append(linea);
    };

    agregar("strong", frecuencia);
    lineas.forEach((texto) => agregar("span", texto));

    return globo;
};

export const MapaFrecuencias = ({ frecuencias = [] }) => {
    const mapRef = useRef(null);

    useEffect(() => {
        const puntos = frecuencias
            .map((contacto) => {
                const [lat, lng] = (contacto.localizacion?.gps ?? "").split(",");

                return {
                    lat: parseFloat(lat),
                    lng: parseFloat(lng),
                    frecuencia: contacto.frecuencia?.frecuencia,
                    nombre: contacto.nombre,
                    localidad: contacto.localizacion?.localidad,
                    provincia: contacto.localizacion?.provincia,
                };
            })
            .filter((punto) => !isNaN(punto.lat) && !isNaN(punto.lng));

        let map;

        googleMapsLoader.load().then(async () => {
            const { Map } = await google.maps.importLibrary("maps");

            const centroPorDefecto = { lat: 40.4168, lng: -3.7038 }; // España

            map = new Map(mapRef.current, {
                center: puntos[0]
                    ? { lat: puntos[0].lat, lng: puntos[0].lng }
                    : centroPorDefecto,
                zoom: puntos.length ? 10 : 6,
            });

            const infoWindow = new google.maps.InfoWindow();
            const bounds = new google.maps.LatLngBounds();

            puntos.forEach((punto) => {
                const position = { lat: punto.lat, lng: punto.lng };

                const marker = new google.maps.Marker({
                    position,
                    map,
                    title: punto.frecuencia ?? punto.nombre ?? "Contacto",
                });

                marker.addListener("click", () => {
                    const ubicacion = [punto.localidad, punto.provincia]
                        .filter(Boolean)
                        .join(", ");

                    infoWindow.setContent(
                        contenidoGlobo([
                            punto.frecuencia,
                            punto.nombre,
                            ubicacion,
                        ])
                    );
                    infoWindow.open({ anchor: marker, map });
                });

                bounds.extend(position);
            });

            if (puntos.length > 1) {
                map.fitBounds(bounds);
            }
        });
    }, [frecuencias]);

    return (
        <div
            ref={mapRef}
            className="bg-panel w-full h-full rounded-xl border-[5px] border-escborde"
        ></div>
    );
};
