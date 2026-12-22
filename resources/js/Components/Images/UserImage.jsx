import { Link } from "@inertiajs/react";

export const UserImage = ({ userDB, link }) => {
    const estilosBase = "w-[34px] h-[34px] rounded-full shrink-0";
    const estilosAdmin =
        "border-2 border-ledmsg";

    // El borde dorado marca a los administradores (rol id 2), igual que en
    // el resto de la app (DatosUsuario, AppProvider).
    const isAdmin = (userDB?.roles ?? []).some((rol) => rol.id === 2);

    const styleUserImg = isAdmin
        ? estilosBase + " " + estilosAdmin
        : estilosBase;

    let isPhoto = userDB.photo != "/storage/images/" ? 1 : 0;

    return (
        <Link href={link}>
            <div
                className="tecla h-[48px] max-w-[220px] px-3 gap-3 flex flex-row items-center rounded-md border border-escborde"
            >
                {isPhoto ? (
                    <img
                        className={styleUserImg}
                        src={userDB.photo}
                        alt="Imagen del usuario"
                    />
                ) : (
                    <span
                        className={`flex items-center justify-center ${styleUserImg}`}
                    >
                        <i className="fa-regular fa-circle-user"></i>
                    </span>
                )}
                <div className="min-w-0 flex flex-col text-texto">
                    <span className="truncate font-semibold text-sm">
                        {userDB.username}
                    </span>
                    <span className="truncate text-xs text-rotulo">
                        {userDB.indicativo ?? userDB.email}
                    </span>
                </div>
            </div>
        </Link>
    );
};
