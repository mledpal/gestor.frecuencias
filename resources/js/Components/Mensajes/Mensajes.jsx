import { DatosUsuario } from "../Usuarios/Forms/DatosUsuario";
import { BotonIcono } from "../BotonIcono/BotonIcono";
import { useMensajes } from "./hooks/useMensajes";

export const Mensajes = ({
    handleOpenUserSearcher,
    handleOpenSendMessage,
    setUserID,
    setVista,
    setID,
    onPlegar,
}) => {
    const { mensajes, handleUserClicked, handleDeleteConversation } =
        useMensajes({
            handleOpenSendMessage,
            setUserID,
            setID,
        });

    const clasesBotonesFormulario =
        "cursor-pointer hover:scale-150 duration-150 hover:ease-in ease-linear select-none";

    return (
        <>
            <div className="flex flex-col items-center justify-between  w-full h-full">
                <header
                    name="mensajes"
                    className="w-full flex flex-row items-center justify-between p-6 h-[75px] bg-chasis"
                >
                    <div
                        name="botones_comentarios"
                        className="w-1/5 flex flex-row items-center justify-around"
                    >
                        <i
                            // onClick={submit}
                            className={`fa-solid fa-magnifying-glass text-texto ${clasesBotonesFormulario} `}
                            onClick={() =>
                                handleOpenUserSearcher
                                    ? handleOpenUserSearcher("xxl")
                                    : setVista("buscar_usuario")
                            }
                        ></i>
                        {/* <i
                        className={`fa-solid fa-person-walking-arrow-right text-texto `}
                    ></i> */}
                    </div>
                    <h2 className="w-full text-center font-bold text-lg desktop:text-xl">
                        Conversaciones
                    </h2>
                    <div className="w-1/5 flex justify-end">
                        {onPlegar && (
                            <BotonIcono
                                icono="fa-angles-right"
                                titulo="Plegar las conversaciones"
                                onClick={onPlegar}
                            />
                        )}
                    </div>
                </header>

                <main
                    name="lista_mensajes"
                    className="w-full h-full mt-4 p-0 overflow-y-auto select-none"
                >
                    {mensajes?.length
                        ? mensajes.map((c, index) => {
                              return (
                                  <div
                                      key={index}
                                      onClick={(e) =>
                                          handleUserClicked(e, c.id)
                                      }
                                  >
                                      <DatosUsuario
                                          c={c}
                                          handleDeleteConversation={
                                              handleDeleteConversation
                                          }
                                      />
                                  </div>
                              );
                          })
                        : (
                              <p className="p-6 text-center text-sm text-rotulo">
                                  No hay mensajes
                              </p>
                          )}
                </main>
            </div>
        </>
    );
};
