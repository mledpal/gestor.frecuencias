/**
 * Junta los contactos que comparten coordenadas: en el catálogo de
 * localizaciones es lo habitual y sus marcadores se taparían entre sí.
 */
export const puntosMapa = (contactos) => {
    const puntos = new Map();

    contactos.forEach((contacto) => {
        const [lat, lng] = (contacto.localizacion?.gps ?? "")
            .split(",")
            .map(parseFloat);

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        const clave = `${lat},${lng}`;
        const punto = puntos.get(clave) ?? { clave, lat, lng, contactos: [] };

        punto.contactos.push(contacto);
        puntos.set(clave, punto);
    });

    return [...puntos.values()];
};
