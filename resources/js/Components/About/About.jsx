/**
 * Componente que muestra información sobre el autor y el proyecto.
 */

import { useContext } from "react";
import { AppContext } from "../AppProvider";
import { BotonesFormulario } from "../BotonesFormulario/BotonesFormulario";
import { Paypal } from "./Paypal";

export const About = ({ handleOpenAbout }) => {
    const { isSmallScreen } = useContext(AppContext);

    const clasesMovil = "w-screen h-screen ";
    const clasesPC = "w-[800px] h-4/5 ";
    const clasesComunes =
        "bg-panel  flex flex-col items-center justify-between  rounded-xl m-auto select-none";

    const clasesAbout = isSmallScreen ? clasesMovil : clasesPC;

    return (
        <div
            className={clasesAbout + clasesComunes}
            onClick={() => handleOpenAbout(null)}
        >
            <header className="w-full flex items-center justify-center bg-chasis border-b border-escborde rounded-tr-xl rounded-tl-xl p-5 font-bold text-xl ">
                Acerca de
            </header>
            <main
                className={`p-4 w-full flex ${
                    isSmallScreen ? " flex-col" : "flex-row"
                }  items-center justify-center`}
            >
                <div className="w-full h-1/3 flex items-center justify-center p-4 ">
                    <img
                        src="img/miguel.webp"
                        className={` ${
                            isSmallScreen
                                ? "h-[100px] w-[100px]"
                                : "h-[200px] w-[200px]"
                        } rounded-full`}
                    />
                </div>
                <article className="w-10/12 h-2/3 flex flex-col items-center justify-around font-sans">
                    <p
                        className={` ${
                            isSmallScreen ? "text-lg" : "text-xl"
                        } font-bold`}
                    >
                        @migueldj80
                    </p>
                    <p
                        className={` ${
                            isSmallScreen ? "text-sm" : "text-lg"
                        } text-center p-2 font-thin text-rotulo`}
                    >
                        Gestión de frecuencias de radioaficionados v.1.0
                    </p>

                </article>
            </main>

            <Paypal />

            <footer className="w-full p-5 flex items-center justify-around  bg-chasis border-t border-escborde rounded-br-xl rounded-bl-xl font-bold text-xl  ">
                <BotonesFormulario actionExit={() => handleOpenAbout(null)} />
            </footer>
        </div>
    );
};
