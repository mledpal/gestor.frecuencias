export const NoContactos = ({
    handleOpenBuscador,
    handleOpen,
    handleOpenUserSearcher,
    verSeleccion,
}) => {
    const cssButtons =
        "tecla w-full max-w-[240px] h-[110px] p-3 border border-escborde rounded-lg text-texto select-none flex flex-col items-center justify-center gap-2 text-center text-sm";

    const cssIcons = "text-xl text-rotulo";

    return (
        <>
            <div className="flex flex-col items-center justify-between gap-2 w-full h-full">
                <header
                    name="mensajes"
                    className="w-full flex flex-row items-center justify-center p-6 h-[75px] bg-chasis"
                >
                    <h2 className="font-bold text-lg desktop:text-xl">
                        Gestión de Frecuencias
                    </h2>
                </header>

                <main className="h-full w-full grid grid-cols-2 desktop:grid-cols-3 content-center justify-items-center gap-4 p-4">
                    <button type="button"
                        className={cssButtons}
                        onClick={() => handleOpen("lg")}
                    >
                        <i
                            className={`fa-solid fa-circle-plus ${cssIcons}`}
                        ></i>
                        <span>Añadir Contacto</span>
                    </button>
                    <button type="button"
                        className={cssButtons}
                        onClick={() => handleOpenBuscador("xxl")}
                    >
                        <i
                            className={`fa-solid fa-magnifying-glass ${cssIcons}`}
                        ></i>
                        <span>Buscar Contacto</span>
                    </button>
                    <button type="button"
                        className={cssButtons}
                        onClick={() => {
                            handleOpenUserSearcher("xxl");
                        }}
                    >
                        <i className={`fa-solid fa-users ${cssIcons}`}></i>
                        <span>Buscar Usuario</span>
                    </button>
                    <button type="button"
                        className={cssButtons}
                        onClick={() => verSeleccion("favorito")}
                    >
                        <i className={`fa-solid fa-heart ${cssIcons}`}></i>
                        <span>Ver Favoritos</span>
                    </button>
                    <button type="button"
                        className={cssButtons}
                        onClick={() => verSeleccion("privado")}
                    >
                        <i className={`fa-solid fa-lock ${cssIcons}`}></i>
                        <span>Ver Privados</span>
                    </button>
                    <button type="button"
                        className={cssButtons}
                        onClick={() => verSeleccion("todos")}
                    >
                        <i className={`fa-solid fa-asterisk ${cssIcons}`}></i>
                        <span>Ver Todos</span>
                    </button>
                </main>
            </div>
        </>
    );
};
