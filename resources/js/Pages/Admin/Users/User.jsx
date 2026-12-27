import { formatearEscucha } from "@/Helpers/escuchas";
import { AccionesUsuario } from "./AccionesUsuario";
import { AvisoDenuncias } from "./AvisoDenuncias";

export const User = ({ user, isSmallScreen, verDenuncias, acciones }) => {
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
                    <span>
                        Última conexión: {formatearEscucha(user.conectado_en)}
                    </span>
                    <span>
                        Registro:{" "}
                        {formatearEscucha(user.created_at).slice(0, 10)}
                    </span>
                    <span>Contactos: {user.contactos_count}</span>
                    {user.aviso_inactividad_en && (
                        <span>
                            Avisado el{" "}
                            {formatearEscucha(user.aviso_inactividad_en).slice(
                                0,
                                10
                            )}
                        </span>
                    )}
                </div>
            </div>

            <AvisoDenuncias
                total={user.denuncias_pendientes_count}
                onClick={verDenuncias}
            />

            <AccionesUsuario user={user} {...acciones} />
        </div>
    );
};
