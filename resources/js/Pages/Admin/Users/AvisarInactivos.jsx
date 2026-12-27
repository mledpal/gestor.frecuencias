import { useState } from "react";
import Swal from "sweetalert2";
import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { pedir } from "@/Helpers/escuchas";
import { DIAS_PLAZO, sePuedeAvisar } from "@/Helpers/filtrosUsuarios";

const LOTE = 10;

/** Avisa por correo a los inactivos del listado que aún no están avisados. */
export const AvisarInactivos = ({ usuarios, alTerminar }) => {
    const [enviando, setEnviando] = useState(false);
    const ids = usuarios.filter((u) => sePuedeAvisar(u)).map((u) => u.id);

    const enviar = async () => {
        const { isConfirmed } = await Swal.fire({
            icon: "warning",
            title:
                ids.length === 1
                    ? "¿Avisar a 1 usuario inactivo?"
                    : `¿Avisar a ${ids.length} usuarios inactivos?`,
            text: `Recibirán un correo con ${DIAS_PLAZO} días de plazo para volver a entrar. Ninguna cuenta se elimina sola.`,
            showCancelButton: true,
            confirmButtonText: "Enviar",
            cancelButtonText: "Cancelar",
        });
        if (!isConfirmed) return;

        setEnviando(true);
        let enviados = 0;
        let fallidos = 0;
        let error = null;

        // En lotes, para no agotar el tiempo de una sola petición.
        try {
            for (let i = 0; i < ids.length; i += LOTE) {
                const { cuerpo } = await pedir(
                    route("admin_usuarios_avisar"),
                    "POST",
                    { ids: ids.slice(i, i + LOTE) }
                );
                enviados += cuerpo.enviados;
                fallidos += cuerpo.fallidos;
            }
        } catch (e) {
            error = e.message;
        }

        setEnviando(false);
        alTerminar();
        Swal.fire({
            icon: error || fallidos ? "warning" : "success",
            title: `Correos enviados: ${enviados}`,
            text:
                error ??
                (fallidos
                    ? `No se pudieron enviar: ${fallidos}. Puedes volver a intentarlo.`
                    : undefined),
        });
    };

    return (
        <BotonIcono
            icono={enviando ? "fa-spinner fa-spin" : "fa-envelope"}
            titulo={
                ids.length
                    ? `Avisar por correo a los inactivos (${ids.length})`
                    : "No hay inactivos por avisar en el listado"
            }
            disabled={enviando || !ids.length}
            onClick={enviar}
        />
    );
};
