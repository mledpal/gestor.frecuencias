import React, { useContext, useEffect } from "react";
import { Dialogo } from "@/Components/Dialogo/Dialogo";

import { useState } from "react";

import { AppContext } from "@/Components/AppProvider";
import { CuadroFiltros } from "@/Components/Contactos/CuadroFiltros";
import { EditarContacto } from "@/Components/Contactos/Form/EditarContacto";
import { BotonIcono } from "@/Components/BotonIcono/BotonIcono";
import { TablaContactos } from "@/Components/Contactos/TablaContactos";
import { useVistaTabla } from "@/hooks/useVistaTabla";
import { ListaContactos } from "@/Components/Contactos/ListaContactos";
import { NoContactos } from "@/Components/Contactos/NoContactos";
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

    const {
        contactosFiltrados,
        filtros,
        listaFiltros,
        visible,
        handleCheck,
        handleFilterVisible,
        handlerCheckUncheck,
        eraseContact,
        updateContact,
        busquedaReset,
        isLoading,
        verSeleccion,
    } = useFilters(busqueda);

    // En tabla se ocupa también el hueco del detalle; al abrir un contacto
    // vuelve la lista estrecha con su ficha al lado.
    const [enTabla, setEnTabla] = useVistaTabla();
    const verTabla = enTabla && !datos;

    const { datosNuevos, handleOpen, open } = useContactoCreate();

    const [size, setSize] = useState(null);
    const handleOpenBuscador = (value) => setSize(value);

    const [sizeAyuda, setSizeAyuda] = useState(null);
    const handleOpenHelp = (value) => setSizeAyuda(value);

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
                    className={`h-full bg-panel border-r border-escborde flex flex-col overflow-y-auto overflow-x-hidden ${
                        verTabla ? "flex-1 min-w-0" : "w-[320px] shrink-0"
                    }`}
                >
                    <div
                        name="botones_contactos"
                        className="sticky top-0 z-10 w-full shrink-0 bg-chasis border-b border-escborde"
                    >
                        <div className="p-2 flex flex-row items-center gap-1">
                            <BotonIcono
                                icono="fa-plus"
                                titulo="Añadir contacto"
                                onClick={() => handleOpen("lg")}
                            />
                            <BotonIcono
                                icono="fa-magnifying-glass"
                                titulo="Buscar contacto"
                                activo={!!busqueda}
                                onClick={() => handleOpenBuscador("xxl")}
                            />
                            {busqueda && (
                                <BotonIcono
                                    icono="fa-broom"
                                    titulo="Borrar la búsqueda"
                                    onClick={() => busquedaReset()}
                                />
                            )}
                            <BotonIcono
                                icono="fa-filter"
                                titulo="Filtros"
                                activo={visible}
                                onClick={handleFilterVisible}
                            />
                            <BotonIcono
                                icono="fa-circle-question"
                                titulo="Ayuda"
                                onClick={() => handleOpenHelp("xxl")}
                            />
                            <span className="grow" />
                            <BotonIcono
                                icono={enTabla ? "fa-list" : "fa-table"}
                                titulo={
                                    enTabla ? "Ver como lista" : "Ver como tabla"
                                }
                                onClick={() => {
                                    setEnTabla(!enTabla);
                                    if (!enTabla) setDatos(null);
                                }}
                            />
                        </div>
                        {visible && (
                            <CuadroFiltros
                                handleCheck={handleCheck}
                                filtros={filtros}
                                listaFiltros={listaFiltros}
                                handlerCheckUncheck={handlerCheckUncheck}
                            />
                        )}
                    </div>

                    {isLoading ? (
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
                            contactos={contactosFiltrados}
                            setDatos={setDatos}
                        />
                    ) : (
                        <ListaContactos
                            contactos={contactosFiltrados}
                            setDatos={setDatos}
                        />
                    )}
                </section>

                <div
                    id="detalle"
                    className={
                        verTabla
                            ? "hidden"
                            : "h-full overflow-y-auto flex-1 min-w-0"
                    }
                >
                    {datos ? (
                        <EditarContacto
                            datos={datos}
                            selects={selects}
                            isFocused={true}
                            setDatos={setDatos}
                            borrarContacto={borrarContacto}
                            updateContact={updateContact}
                            userDB={userDB}
                        />
                    ) : (
                        <NoContactos
                            handleOpen={handleOpen}
                            handleOpenBuscador={handleOpenBuscador}
                            handleOpenUserSearcher={handleOpenUserSearcher}
                            verSeleccion={verSeleccion}
                        />
                    )}
                </div>
                <div
                    id="mensajes"
                    className="h-full w-3/12 shrink-0 bg-panel border-l border-escborde flex flex-col items-center justify-start"
                >
                    {datos ? (
                        <Comentarios datos={datos} isAdmin={isAdmin} />
                    ) : (
                        <Mensajes
                            userDB={userDB}
                            handleOpenUserSearcher={handleOpenUserSearcher}
                            handleOpenSendMessage={handleOpenSendMessage}
                            setUserID={setUserID}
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
