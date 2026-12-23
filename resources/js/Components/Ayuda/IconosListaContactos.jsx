const ATAJOS = [
    ["/", "Escribir en el buscador de la lista"],
    ["N", "Crear un contacto"],
    ["↑ ↓", "Abrir el contacto anterior o el siguiente"],
    ["Intro", "Desde el buscador, abrir el primer resultado"],
    ["Esc", "Cerrar la ficha del contacto o vaciar el buscador"],
];

/**
 *  Componente que muestra ayuda acerca de los iconos que se utilizan en la lista de contactos
 * @returns {JSX.Element}
 */
export const IconosListaContactos = () => {
    return (
        <div className="w-full items-center justify-normal">
            <article className="w-3/4 m-auto mb-4">
                <header className="text-center bg-chasis rounded-tr-lg rounded-tl-lg">
                    <h2 className="font-bold text-xl p-2">Iconos superiores</h2>
                </header>
                <main>
                    <ol className="text-texto bg-panel p-4 rounded-bl-lg rounded-br-lg">
                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <i className="fa-solid fa-circle-plus scale-150"></i>
                            <p>
                                Abre la ventana de diálogo para crear un nuevo
                                contacto
                            </p>
                        </li>
                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <i className="fa-solid fa-sliders scale-150"></i>
                            <p>
                                Abre la búsqueda avanzada. Resaltado, indica que
                                hay una activa
                            </p>
                        </li>
                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <i className="fa-solid fa-broom scale-150"></i>
                            <p>
                                Recarga los contactos iniciales tras una
                                búsqueda
                            </p>
                        </li>
                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <i className="fa-solid fa-filter scale-150"></i>
                            <p>
                                Muestra los filtros. Se combinan entre sí:
                                favoritos y Aviación deja solo los favoritos de
                                aviación
                            </p>
                        </li>
                    </ol>
                </main>
            </article>

            <article className="w-3/4 m-auto mb-4">
                <header className="text-center bg-chasis rounded-tr-lg rounded-tl-lg">
                    <h2 className="font-bold text-xl p-2">Atajos de teclado</h2>
                </header>
                <main>
                    <ul className="text-texto bg-panel p-4 rounded-bl-lg rounded-br-lg">
                        {ATAJOS.map(([tecla, uso]) => (
                            <li
                                key={tecla}
                                className="flex flex-row items-center gap-4 mb-2"
                            >
                                <kbd className="glifo min-w-12" data-encendido="true">
                                    {tecla}
                                </kbd>
                                <p>{uso}</p>
                            </li>
                        ))}
                    </ul>
                </main>
            </article>

            <article className="w-3/4 m-auto">
                <header className="text-center bg-chasis rounded-tr-lg rounded-tl-lg">
                    <h2 className="font-bold text-xl p-2">
                        Glifos en los contactos
                    </h2>
                </header>
                <main>
                    <ol className="text-texto bg-panel p-4 rounded-bl-lg rounded-br-lg">
                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <span className="glifo" data-encendido="true">
                                OK
                            </span>
                            <p>Contacto comprobado</p>
                        </li>

                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <span className="glifo" data-encendido="false">
                                OK
                            </span>
                            <p>Contacto no comprobado</p>
                        </li>

                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <span className="glifo" data-encendido="true">
                                DUP
                            </span>
                            <p>
                                Indica que el contacto tiene configurado un
                                repetidor
                            </p>
                        </li>
                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <span className="glifo" data-encendido="true">
                                GPS
                            </span>
                            <p>
                                Coordenadas GPS configuradas. Se puede abrir un
                                mapa
                            </p>
                        </li>

                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <span className="glifo" data-encendido="true">
                                PRI
                            </span>
                            <p>Contacto privado. No se comparte</p>
                        </li>

                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <span className="glifo" data-encendido="true">
                                FAV
                            </span>
                            <p>Contacto favorito</p>
                        </li>

                        <li className="flex flex-row items-center justify-start gap-4 w-full m-auto mb-2">
                            <span className="glifo" data-encendido="true">
                                WFM
                            </span>
                            <p>Modo de transmisión</p>
                        </li>
                    </ol>
                </main>
            </article>
        </div>
    );
};
