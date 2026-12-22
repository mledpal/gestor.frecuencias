/**
 * Componente que muestra la ayuda de la aplicación
 */

import { useContext } from "react";
import { BotonesFormulario } from "../BotonesFormulario/BotonesFormulario";
import { AppContext } from "../AppProvider";
import { IconosListaContactos } from "./IconosListaContactos";
import { SendEmail } from "./SendEmail";
import { Paypal } from "../About/Paypal";

export const Ayuda = ({ handleOpenHelp, ayuda }) => {
    const { isSmallScreen } = useContext(AppContext);

    const clasesMovil = "w-screen h-screen ";
    const clasesPC = "w-2/3 min-h-full ";
    const clasesComunes =
        "bg-panel  flex flex-col items-center justify-between  rounded-xl m-auto select-none";

    const clasesAyuda = isSmallScreen ? clasesMovil : clasesPC;

    return (
        <div
            className={clasesAyuda + clasesComunes}
            onClick={() => handleOpenHelp(null)}
        >
            <header className="w-full flex items-center justify-center bg-chasis border-b border-escborde rounded-tr-xl rounded-tl-xl p-5 font-bold text-xl ">
                Ayuda
            </header>

            <main
                className={`p-4 w-full h-full flex flex-col justify-around ${
                    ayuda === undefined ? "items-center" : "items-start "
                }`}
            >
                {ayuda === undefined && (
                    <a
                        href="/storage/documents/manual.pdf"
                        download="manual.pdf"
                        target="_blank"
                        className="tecla text-texto p-2 rounded-md font-bold  text-lg  hover:shadow-2xl transition-all duration-300 ease-in-out shadow-2"
                    >
                        <i className="fa-solid fa-book p-2"></i>
                        Descargue el manual de la aplicación
                    </a>
                )}
                {ayuda === "iconos-lista-contactos" && <IconosListaContactos />}

                <SendEmail />

                {!isSmallScreen && <Paypal />}
            </main>

            <footer className="w-full p-5 flex items-center justify-around bg-chasis border-t border-escborde rounded-br-xl rounded-bl-xl font-bold text-xl  ">
                <BotonesFormulario actionExit={() => handleOpenHelp(null)} />
            </footer>
        </div>
    );
};
