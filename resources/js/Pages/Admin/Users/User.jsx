export const User = ({ user, isSmallScreen, deleteUser, swapAdmin, quitarDosPasos, onShowMap }) => {
    return (
        <div
            className={`relative flex flex-col items-center justify-between gap-3 p-4 pt-12 h-full select-none rounded-xl bg-panel shadow-lg ${
                user.isAdmin
                    ? "border-2 border-ledmsg "
                    : "border border-escborde"
            }`}
        >
            <img
                className={`absolute -top-6 w-[70px] h-[70px] rounded-full object-cover ${
                    user.isAdmin
                        ? " border-2 border-ledmsg"
                        : "border-2 border-escborde"
                }`}
                src={user.photo}
            ></img>

            <div className="flex flex-col items-center justify-normal w-full">
                <span className="text-center font-bold text-xl">
                    {user.username}
                </span>
                <span
                    className={`${
                        isSmallScreen ? "text-xs" : "text-base"
                    } text-center text-rotulo`}
                >
                    {user.nombre} {user.apellidos}
                </span>
                <span className="text-center text-xs text-rotulo break-all">
                    {user.email}
                </span>
            </div>

            <div className="w-full flex flex-col gap-2 text-center font-thin text-xs text-rotulo">
                <div className="flex flex-col items-center justify-around">
                    <span>{user.localizacion?.localidad}</span>
                    <span>{user.localizacion?.provincia}</span>
                    <span>{user.localizacion?.gps}</span>
                </div>
                <div className="flex flex-col items-center justify-around">
                    <span>{user.ip}</span>
                    <span>{user.ultima_conexion}</span>
                </div>
            </div>

            <div className="w-full flex flex-row items-center justify-center gap-6 pt-2">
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
        </div>
    );
};
