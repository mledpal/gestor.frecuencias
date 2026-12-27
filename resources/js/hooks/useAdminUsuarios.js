import { comoPost } from "@/Helpers/metodoHttp";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

import { useEffect, useState } from "react";
import { useForm } from "@inertiajs/react";

export const useAdminUsuarios = () => {
    const [usuarios, setUsuarios] = useState(null);

    const getUsers = () => {
        fetch(route("admin_usuarios"))
            .then((res) => res.json())
            .then((res) => setUsuarios(res))
            .catch((err) => console.error(err));
    };

    useEffect(() => {
        getUsers();
    }, []);

    const { setData } = useForm({
        id: null,
    });

    const mensajeOK = (mensaje) => {
        Swal.fire({
            icon: "success",
            title: mensaje,
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 1000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            },
        });
    };

    const mensajeError = (error) => {
        Swal.fire({
            icon: "error",
            title: "Hubo un error",
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 1000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            },
        });
    };

    const swapAdmin = (id) => {
        // Fetch directo (no Inertia post): el controlador devuelve JSON, no
        // una respuesta Inertia, y una visita Inertia trataría esa respuesta
        // como una navegación de página completa.
        fetch(route("usuario_swap_admin", { id: id }), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-Requested-With": "XMLHttpRequest",
                "X-CSRF-TOKEN":
                    document.head.querySelector("#meta_token").content,
            },
        })
            .then((res) => {
                if (!res.ok) throw new Error("No autorizado");
                return res.json();
            })
            .then(() => {
                getUsers();
                mensajeOK("Cambio realizado");
            })
            .catch(() => {
                mensajeError("Hubo un error");
            });
    };

    const quitarDosPasos = (user) => {
        Swal.fire({
            title: `¿Quitar la verificación en dos pasos a ${user.username}?`,
            text: "Podrá entrar solo con su contraseña. Hazlo únicamente si ha perdido el móvil y sabes que es quien dice ser.",
            showCancelButton: true,
            confirmButtonText: "Quitar",
            cancelButtonText: "Cancelar",
            icon: "warning",
        }).then((result) => {
            if (!result.isConfirmed) return;

            fetch(route("usuario_quitar_dos_pasos", { id: user.id }), {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                    "X-CSRF-TOKEN":
                        document.head.querySelector("#meta_token").content,
                },
            })
                .then((res) => {
                    if (!res.ok) throw new Error("No autorizado");
                    getUsers();
                    mensajeOK("Verificación desactivada");
                })
                .catch(() => mensajeError("Hubo un error"));
        });
    };

    const deleteUser = (id) => {
        withReactContent(Swal)
            .fire({
                title: "¿Desea eliminar al usuario?",
                showDenyButton: true,
                showCancelButton: false,
                confirmButtonText: "Si",
                denyButtonText: `No`,
                icon: "question",
            })
            .then((result) => {
                if (result.isConfirmed) {
                    setData({ id: id });
                    fetch(`user/${id}/delete`, comoPost({
                        headers: {
                            "Content-Type": "application/json",
                            Accept: "application/json",
                            "X-Requested-With": "XMLHttpRequest",
                            "X-CSRF-TOKEN":
                                document.head.querySelector("#meta_token")
                                    .content,
                        },
                        method: "DELETE",
                    }))
                        .then((res) => res.json())
                        .then((res) => {
                            mensajeOK("Usuario eliminado correctamente");
                            getUsers();
                        })
                        .catch((err) => {
                            mensajeError("Hubo un error");
                        });

                    // delete(route("usuario_eliminar", { id: id }),
                    // {
                    //     onSuccess: () => {
                    //         mensajeOK("Usuario eliminado correctamente");
                    //         getUsers();
                    //     },
                    //     onError: () => {
                    //         mensajeError("Hubo un error");
                    //     },
                    // });
                } else if (result.isDenied) {
                    Swal.fire("Cancelado", "", "info");
                }
            });
    };

    const getFrecuenciasUsuario = (id) =>
        fetch(route("admin_usuario_frecuencias", { id })).then((res) =>
            res.json()
        );

    return {
        deleteUser,
        swapAdmin,
        quitarDosPasos,
        usuarios,
        getUsers,
        getFrecuenciasUsuario,
    };
};
