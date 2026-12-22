import { useContext, useState } from "react";
import { AppContext } from "../AppProvider";
import { BotonesFormulario } from "../BotonesFormulario/BotonesFormulario";

export const Colores = ({ handleOpenSetColor, setData }) => {
    const { isSmallScreen } = useContext(AppContext);

    const colores = [
        "blue",
        "emerald",
        "fuchsia",
        "gray",
        "green",
        "indigo",
        "orange",
        "pink",
        "purple",
        "red",
        "rose",
        "sky",
        "violet",
        "yellow",
    ];
    const intensidades = [
        "100",
        "200",
        "300",
        "400",
        "500",
        "600",
        "700",
        "800",
        "900",
    ];

    const [color, setColor] = useState("blue-100");


    const handlerColor = () => {
        const clrselect = document.getElementById("colores").value+"-"+document.getElementById("intensidades").value;
        setColor(clrselect);
    }

    const clasesMovil = "w-screen ";
    const clasesPC = "w-1/3 min-h-full ";
    const clasesComunes =
        "bg-panel  flex flex-col items-center justify-between  rounded-xl m-auto select-none";

    const claseModal = isSmallScreen ? clasesMovil : clasesPC;

    return (
        <div
            className={`${
                isSmallScreen ? clasesMovil : clasesPC
            } ${clasesComunes}`}
        >
            <header className="w-full flex items-center justify-center bg-chasis border-b border-escborde rounded-tr-xl rounded-tl-xl p-5 font-bold text-xl ">
                Elija un color
            </header>
            <main
                className="p-4 w-full h-full flex flex-col items-center justify-center gap-2"
                autoFocus="on"
            >
                <div className="w-full flex flex-col text-center">
                    <label htmlFor="colores">Color</label>
                    <select
                        id="colores"
                        className="bg-panel text-texto"
                        onChange={(e) => handlerColor(e.target.value)}
                    >
                        {colores.map((color, index) => (
                            <option key={index} value={color}>
                                {color}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="w-full flex flex-col text-center">
                    <label htmlFor="intensidades">Intensidad</label>
                    <select
                        id="intensidades"
                        className="bg-panel text-texto"
                        onChange={(e) => handlerColor(e.target.value)}
                    >
                        {intensidades.map((intensidad, index) => (
                            <option key={index} value={intensidad}>
                                {intensidad}
                            </option>
                        ))}
                    </select>
                </div>
                <div
                    id="ejemplo"
                    className={`w-full flex flex-col text-center p-3 bg-${color}`}
                >
                    <p>Color de Ejemplo</p>
                </div>
            </main>
            <footer className="w-full flex flex-row items-center justify-around p-4">
                <BotonesFormulario
                    actionSubmit={() => {
                        setData(
                            "color",
                            document.getElementById("colores").value +
                                "-" +
                                document.getElementById("intensidades").value
                        );
                        handleOpenSetColor(null);
                    }}
                    textSubmit="Aplicar"
                    iconSubmit="fas fa-check"
                    actionExit={() => handleOpenSetColor(null)}
                    textExit="Cancelar"
                    iconExit="fas fa-times"
                />
            </footer>
        </div>
    );
};
