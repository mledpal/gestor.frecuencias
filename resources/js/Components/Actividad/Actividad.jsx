import { useActividad } from "@/hooks/useActividad";
import { MapaActividad } from "./MapaActividad";

/** Mapa de calor con su carga. Sin `contactoId` reúne todos los contactos. */
export const Actividad = ({ contactoId, version }) => {
    const { actividad, error } = useActividad(contactoId, version);

    if (error)
        return (
            <p role="alert" className="text-sm text-error">
                {error}
            </p>
        );
    if (!actividad) return <p className="text-sm text-rotulo">Cargando…</p>;
    if (!actividad.total)
        return (
            <p className="text-sm text-rotulo">
                Pulsa «Lo acabo de oír» en tus contactos y aquí verás a qué
                horas hay más actividad.
            </p>
        );

    return (
        <MapaActividad
            celdas={actividad.celdas}
            etiqueta="Escuchas por día de la semana y hora"
        />
    );
};
