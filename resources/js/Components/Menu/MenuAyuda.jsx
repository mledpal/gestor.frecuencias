import { Dialogo } from "@/Components/Dialogo/Dialogo";
import { Link } from "@inertiajs/react";
import { useState } from "react";
import { About } from "../About/About";
import { Ayuda } from "../Ayuda/Ayuda";

export const MenuAyuda = () => {
    const [size, setSize] = useState(null);
    const handleOpenAbout = (value) => setSize(value);

    const [sizeHelp, setSizeHelp] = useState(null);
    const handleOpenHelp = (value) => setSizeHelp(value);

    return (
        <>
            <li
                className="p-2 w-full flex flex-row items-center justify-between cursor-pointer rounded-xl hover:bg-colorbg300 hover:drop-shadow-md "
                onClick={() => handleOpenAbout("xxl")}
            >
                <i className="fa-solid fa-info"></i>
                Acerca de
            </li>

            <li
                className="p-2 w-full flex flex-row items-center justify-between cursor-pointer rounded-xl hover:bg-colorbg300 hover:drop-shadow-md "
                onClick={() => handleOpenHelp("xxl")}
            >
                <i className="fa-solid fa-question"></i>
                Ayuda
            </li>

            {[
                ["normas", "fa-scale-balanced", "Normas de uso"],
                ["privacidad", "fa-user-shield", "Privacidad"],
            ].map(([ruta, icono, texto]) => (
                <li key={ruta}>
                    <a
                        href={route(ruta)}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 w-full flex flex-row items-center justify-between rounded-xl hover:bg-colorbg300 hover:drop-shadow-xs"
                    >
                        <i className={`fa-solid ${icono}`} aria-hidden="true"></i>
                        {texto}
                    </a>
                </li>
            ))}

            <hr className="my-2" />

            <Link
                href={route("logout")}
                method="post"
                as="button"
                className="w-full"
            >
                <li className="p-2 w-full flex flex-row items-center justify-between cursor-pointer rounded-xl hover:bg-colorbg300 hover:drop-shadow-xs ">
                    <i className="fa-solid fa-right-from-bracket"></i>
                    Desconectar
                </li>
            </Link>

            <Dialogo
                open={
                    size === "xs" ||
                    size === "sm" ||
                    size === "md" ||
                    size === "lg" ||
                    size === "xl" ||
                    size === "xxl"
                }
                handler={handleOpenAbout}
                className="w-screen h-screen bg-transparent backdrop-blur-xs shadow-transparent flex flex-col m-auto  items-center justify-center overflow-y-auto"
            >
                <About handleOpenAbout={handleOpenAbout} />
            </Dialogo>

            <Dialogo
                open={
                    sizeHelp === "xs" ||
                    sizeHelp === "sm" ||
                    sizeHelp === "md" ||
                    sizeHelp === "lg" ||
                    sizeHelp === "xl" ||
                    sizeHelp === "xxl"
                }
                handler={handleOpenHelp}
                className="w-screen h-screen bg-transparent shadow-transparent flex flex-col m-auto  items-center justify-center overflow-y-auto"
            >
                <Ayuda handleOpenHelp={handleOpenHelp} />
            </Dialogo>
        </>
    );
};

//
