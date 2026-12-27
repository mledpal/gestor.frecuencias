/** Botones de administración de un usuario, en la tarjeta y en la tabla. */
export const AccionesUsuario = ({
    user,
    deleteUser,
    swapAdmin,
    quitarDosPasos,
    onShowMap,
}) => {
    return (
        <div className="flex flex-row items-center justify-center gap-6 pt-2">
            {!user.isAdmin ? (
                <div
                    className="flex flex-row gap-1 hover:scale-150 duration-200 cursor-pointer rounded-full p-2 text-ledrx"
                    onClick={() => swapAdmin(user.id)}
                    title="Promover a administrador"
                >
                    <i className="fa-solid fa-shield"></i>
                    <i className="fa-solid fa-arrow-up"></i>
                </div>
            ) : (
                <div
                    className="flex flex-row gap-1 hover:scale-150 duration-200 cursor-pointer rounded-full bg-chasis p-2 text-error"
                    onClick={() => swapAdmin(user.id)}
                    title="Quitar administrador"
                >
                    <i className="fa-solid fa-shield-halved"></i>
                    <i className="fa-solid fa-arrow-down"></i>
                </div>
            )}
            {user.frecuencias_localizadas_count > 0 && (
                <i
                    className="fa-solid fa-map-location-dot text-enlace hover:scale-150 duration-200 cursor-pointer"
                    onClick={() => onShowMap(user)}
                    title="Ver frecuencias en el mapa"
                ></i>
            )}
            {user.dosPasos && (
                <i
                    className="fa-solid fa-mobile-screen text-error hover:scale-150 duration-200 cursor-pointer"
                    onClick={() => quitarDosPasos(user)}
                    title="Quitar la verificación en dos pasos"
                ></i>
            )}
            <i
                className="fa-solid fa-trash-can text-error hover:scale-150 duration-200 cursor-pointer"
                onClick={() => deleteUser(user.id)}
                title="Eliminar usuario"
            ></i>
        </div>
    );
};
