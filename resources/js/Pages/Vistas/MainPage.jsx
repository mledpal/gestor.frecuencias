import { useContext, useEffect, useRef, useState } from "react";
import { Dialogo } from "@/Components/Dialogo/Dialogo";

import { AppContext } from "@/Components/AppProvider";
import { BarraContactos } from "@/Components/Contactos/BarraContactos";
import { EditarContacto } from "@/Components/Contactos/Form/EditarContacto";
import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { TablaContactos } from "@/Components/Contactos/TablaContactos";
import { useVistaTabla } from "@/hooks/useVistaTabla";
import { ListaContactos } from "@/Components/Contactos/ListaContactos";
import { Portada } from "@/Components/Portada/Portada";
import { useListaContactos } from "@/hooks/useListaContactos";
import { useAtajosContactos } from "@/hooks/useAtajosContactos";
import { usePreferencia } from "@/hooks/usePreferencia";
import { useFilters } from "@/hooks/useFilters";
import { NuevoContacto } from "@/Components/Contactos/Form/NuevoContacto";
import { useContactoCreate } from "@/hooks/useContactoCreate";
import { Comentarios } from "@/Components/Comentarios/Comentarios";
import { BuscarContacto } from "@/Components/Contactos/Form/BuscarContacto";
import { Mensajes } from "@/Components/Mensajes/Mensajes";
import { useBuscarUsuario } from "@/hooks/useBuscarUsuario";
import { Conversacion } from "@/Components/Conversacion/Conversacion";
import { BuscarUsuarios } from "@/Components/Usuarios/Forms/BuscarUsuarios";
import { RotatingLines } from "react-loader-spinner";
import { Ayuda } from "@/Components/Ayuda/Ayuda";

export const MainPage = ({ selects, isAdmin, busqueda, userDB }) => {
    const { contactoActivo: datos, setContactoActivo: setDatos } =
        useContext(AppContext);

    const { eraseContact, updateContact, busquedaReset } = useFilters();
    const lista = useListaContactos();
    const buscador = useRef(null);
    const [mensajesPlegados, setMensajesPlegados] = usePreferencia(
        "mensajesPlegados",
        false
    );

    // En tabla se ocupa también el hueco del detalle; al abrir un contacto
    // vuelve la lista estrecha con su ficha al lado.
    const [enTabla, setEnTabla] = useVistaTabla();
    const verTabla = enTabla && !datos;

    const { datosNuevos, handleOpen, open } = useContactoCreate();

    const [size, setSize] = useState(null);
    // Cambia al bloquear a alguien, para releer las conversaciones.
    const [recargaMensajes, setRecargaMensajes] = useState(0);
    const handleOpenBuscador = (value) => setSize(value);

    const [sizeAyuda, setSizeAyuda] = useState(null);
    const handleOpenHelp = (value) => setSizeAyuda(value);

    // La portada se monta la primera vez que se ve y después solo se oculta:
    // así el mapa no se vuelve a cargar y conserva su zoom.
    const portadaVisible = !datos && !verTabla;
    const [portadaMontada, setPortadaMontada] = useState(portadaVisible);
    if (portadaVisible && !portadaMontada) setPortadaMontada(true);

    // Abre el contacto anterior o el siguiente de la lista.
    const mover = (paso) => {
        const { visibles } = lista;
        if (verTabla || !visibles.length) return false;

        const actual = visibles.findIndex((c) => c.id === datos?.id);
        const siguiente =
            actual === -1
                ? 0
                : Math.min(Math.max(actual + paso, 0), visibles.length - 1);

        setDatos(visibles[siguiente]);
        return true;
    };

    useAtajosContactos({
        buscar: () => buscador.current?.focus(),
        nuevo: () => handleOpen(),
        mover,
        cerrar: () => setDatos(null),
    });

    // Lleva a la vista el contacto abierto con las flechas, desde el mapa o
    // desde el espectro, y le pasa el foco si ya estaba en la lista.
    useEffect(() => {
        const activo = document.querySelector("#contactos [aria-current]");
        if (!activo) return;

        activo.scrollIntoView({ block: "nearest" });
        if (document.activeElement?.closest("#lista_contactos"))
            activo.focus({ preventScroll: true });
    }, [datos]);

    const borrarContacto = (id) => {
        setDatos(null);
        eraseContact(id);
    };

    const {
        userID,
        setUserID,
        sizeUserSearchModal,
        sizeUserMsg,
        handleOpenUserSearcher,
        handleOpenSendMessage,
    } = useBuscarUsuario();

    return (
        <>
            <div className="flex flex-row h-full w-full items-center justify-start">
                <section
                    id="contactos"
                    aria-label="Contactos"
                    className={`h-full bg-panel border-r border-escborde flex flex-col ${
                        verTabla ? "flex-1 min-w-0" : "w-[320px] shrink-0"
                    }`}
                >
                    <BarraContactos
                        lista={lista}
                        buscador={buscador}
                        busqueda={busqueda}
                        borrarBusqueda={busquedaReset}
                        nuevoContacto={() => handleOpen()}
                        busquedaAvanzada={() => handleOpenBuscador("xxl")}
                        verAyuda={() => handleOpenHelp("xxl")}
                        enTabla={enTabla}
                        cambiarVista={() => {
                            setEnTabla(!enTabla);
                            if (!enTabla) setDatos(null);
                        }}
                        abrirPrimero={() =>
                            lista.visibles[0] && setDatos(lista.visibles[0])
                        }
                    />

                    <div
                        id="lista_contactos"
                        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden"
                    >
                        {lista.cargando ? (
                            <div className="h-full w-full flex flex-col items-center p-1">
                                <RotatingLines
                                    visible={true}
                                    height="96"
                                    width="96"
                                    color="grey"
                                    strokeWidth="5"
                                    animationDuration="0.75"
                                    ariaLabel="rotating-lines-loading"
                                    wrapperStyle={{}}
                                    wrapperClass=""
                                />
                            </div>
                        ) : verTabla ? (
                            <TablaContactos
                                contactos={lista.visibles}
                                setDatos={setDatos}
                                orden={lista.orden}
                                ordenarPor={lista.ordenarPor}
                            />
                        ) : (
                            <ListaContactos
                                contactos={lista.visibles}
                                setDatos={setDatos}
                            />
                        )}
                    </div>
                </section>

                <div
                    id="detalle"
                    className={
                        verTabla
                            ? "hidden"
                            : "h-full overflow-y-auto flex-1 min-w-0"
                    }
                >
                    {datos && (
                        <EditarContacto
                            datos={datos}
                            selects={selects}
                            isFocused={true}
                            setDatos={setDatos}
                            borrarContacto={borrarContacto}
                            updateContact={updateContact}
                            userDB={userDB}
                        />
                    )}
                    {portadaMontada && (
                        <div className={portadaVisible ? "h-full" : "hidden"}>
                            <Portada
                                lista={lista}
                                abrirContacto={setDatos}
                                nuevoContacto={() => handleOpen()}
                                visible={portadaVisible}
                            />
                        </div>
                    )}
                </div>
                <div
                    id="mensajes"
                    className={`h-full shrink-0 bg-panel border-l border-escborde flex flex-col items-center justify-start ${
                        mensajesPlegados && !datos ? "w-14" : "w-3/12"
                    }`}
                >
                    {datos ? (
                        <Comentarios datos={datos} isAdmin={isAdmin} />
                    ) : mensajesPlegados ? (
                        <div className="py-2 flex flex-col items-center gap-1">
                            <BotonIcono
                                icono="fa-comments"
                                titulo="Mostrar las conversaciones"
                                onClick={() => setMensajesPlegados(false)}
                            />
                            <BotonIcono
                                icono="fa-magnifying-glass"
                                titulo="Buscar usuario"
                                onClick={() => handleOpenUserSearcher("xxl")}
                            />
                        </div>
                    ) : (
                        <Mensajes
                            key={recargaMensajes}
                            userDB={userDB}
                            handleOpenUserSearcher={handleOpenUserSearcher}
                            handleOpenSendMessage={handleOpenSendMessage}
                            setUserID={setUserID}
                            onPlegar={() => setMensajesPlegados(true)}
                        />
                    )}
                </div>
            </div>

            <Dialogo
                id="nuevocontacto"
                name="nuevocontacto"
                open={open}
                handler={handleOpen}
                className="w-screen min-h-screen backdrop-blur-xs bg-transparent shadow-transparent flex flex-col m-auto  overflow-y-auto"
            >
                <NuevoContacto
                    datos={datosNuevos}
                    selects={selects}
                    handleOpen={handleOpen}
                    updateContact={updateContact}
                    // getContacts={this.getContacts}
                />
            </Dialogo>

            <Dialogo
                open={
                    size === "xs" ||
                    size === "sm" ||
                    size === "md" ||
                    size === "lg" ||
                    size === "xl" ||
                    size === "xxl"
                }
                handler={handleOpenBuscador}
                className="w-screen min-h-screen backdrop-blur-xs bg-transparent shadow-transparent flex flex-col m-auto  overflow-y-auto"
            >
                <BuscarContacto
                    isAdmin={isAdmin}
                    selects={selects}
                    handleOpenBuscador={handleOpenBuscador}
                />
            </Dialogo>
            <Dialogo
                open={
                    sizeUserSearchModal === "xs" ||
                    sizeUserSearchModal === "sm" ||
                    sizeUserSearchModal === "md" ||
                    sizeUserSearchModal === "lg" ||
                    sizeUserSearchModal === "xl" ||
                    sizeUserSearchModal === "xxl"
                }
                handler={handleOpenUserSearcher}
                className="w-screen min-h-screen backdrop-blur-xs bg-transparent shadow-transparent flex flex-col m-auto  overflow-y-auto"
            >
                <BuscarUsuarios
                    handleOpenBuscador={handleOpenUserSearcher}
                    handleOpenSendMessage={handleOpenSendMessage}
                    setUserID={setUserID}
                />
            </Dialogo>
            <Dialogo
                open={
                    sizeUserMsg === "xs" ||
                    sizeUserMsg === "sm" ||
                    sizeUserMsg === "md" ||
                    sizeUserMsg === "lg" ||
                    sizeUserMsg === "xl" ||
                    sizeUserMsg === "xxl"
                }
                handler={handleOpenSendMessage}
                className="w-screen min-h-screen backdrop-blur-xs bg-transparent shadow-transparent flex flex-col m-auto  overflow-y-auto"
            >
                <Conversacion
                    handleOpenSendMessage={handleOpenSendMessage}
                    userID={userID}
                    userDB={userDB}
                    alBloquear={() => setRecargaMensajes((n) => n + 1)}
                />
            </Dialogo>
            <Dialogo
                open={
                    sizeAyuda === "xs" ||
                    sizeAyuda === "sm" ||
                    sizeAyuda === "md" ||
                    sizeAyuda === "lg" ||
                    sizeAyuda === "xl" ||
                    sizeAyuda === "xxl"
                }
                handler={handleOpenHelp}
                className="w-screen min-h-screen backdrop-blur-xs bg-transparent shadow-transparent flex flex-col m-auto  overflow-y-auto"
            >
                <Ayuda
                    ayuda="iconos-lista-contactos"
                    handleOpenHelp={handleOpenHelp}
                />
            </Dialogo>
        </>
    );
};
