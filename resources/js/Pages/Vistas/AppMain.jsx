import { Head } from "@inertiajs/react";
import { CabeceraLCD } from "@/Components/Radio/CabeceraLCD";
import { DialogosApp } from "@/Components/Dialogo/DialogosApp";
import { BarraSdr } from "@/Components/Sdr/BarraSdr";
import { SdrProvider } from "@/Components/Sdr/SdrProvider";

import { AppContext } from "@/Components/AppProvider";
import { useContext, useEffect } from "react";
import { Vistas } from "../Vistas";

export const AppMain = ({ userDB, title, selects, busqueda, novedades }) => {
    const {
        isSmallScreen,
        setSelects,
        setUserDB,
        setTitle,
        setBusqueda,
        setVista,
    } = useContext(AppContext);

    useEffect(() => {
        setBusqueda(busqueda);
        setSelects(selects);
        setUserDB(userDB);
        setTitle(title);
    }, [busqueda]);

    useEffect(() => {
        if (isSmallScreen) {
            setVista((prev) => (prev === "main" ? "movil" : prev));
        } else {
            setVista((prev) => (prev === "movil" ? "main" : prev));
        }
    }, [isSmallScreen]);

    return (
        <div
            id="root"
            className="h-screen max-h-screen w-full max-w-full flex flex-col box-border overflow-hidden font-sans"
        >
            <Head title={title} />
            <CabeceraLCD userDB={userDB} />

            <SdrProvider>
                <BarraSdr />
                <main className="flex-1 min-h-0 w-full flex flex-col overflow-y-auto bg-linear-to-b from-chasis to-chasisbajo">
                    <Vistas />
                </main>

                <DialogosApp novedades={novedades} />
            </SdrProvider>
        </div>
    );
};
