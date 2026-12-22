import { AppContext } from "@/Components/AppProvider";
import { useContext } from "react";

export const DatosUsuario = ({ c, handleDeleteConversation }) => {
    const { isSmallScreen } = useContext(AppContext);

    const estilosBase = "w-[50px] h-[50px] rounded-full";
    const estilosAdmin =
        "border-2 border-ledmsg ";

    const isAdmin = c.roles.some((rol) => rol.id === 2);

    const styleUserImg = isAdmin
        ? estilosBase + " " + estilosAdmin
        : estilosBase;

    let isPhoto = c.photo != "/storage/images/" ? 1 : 0;

    return (
        <div
            className={`w-full h-[80px] flex flex-row justify-between bg-panel border-b border-escborde  items-center ${
                isSmallScreen ? "my-0" : "my-2"
            } cursor-pointer hover:bg-campo duration-150`}
        >
            <div
                className=" text-xs font-light flex flex-row items-center justify-between w-10/12"
                link="#"
            >
                <div className="w-1/5 mx-2">
                    <img src={c.photo} className={styleUserImg} />
                </div>

                <div className="flex flex-col w-4/5 h-[80px] items-start justify-center py-4 text-left">
                    <p className="text-lg font-bold">{c.username}</p>
                    <p
                        className={`text-sm ${
                            isAdmin ? "text-enlace" : "text-rotulo"
                        }  italic font-thin`}
                    >
                        {c.indicativo}
                    </p>
                    <span className="text-[.8rem] text-rotulo">
                        {c.last_message.substr(0, 50)}{" "}
                        {c.last_message.length > 50 ? "..." : ""}
                    </span>
                </div>
                {/* <UserImage userDB={c} link="" /> */}
            </div>

            <div className="w-2/12 py-2 text-center flex flex-col items-center justify-between h-full">
                <span className="text-xs">{c.last_message_time}</span>
                <span
                    onClick={(e) => {
                        handleDeleteConversation(e, c.id);
                    }}
                >
                    <i
                        className={`fa-solid fa-trash-can ${
                            isAdmin ? "text-error" : "text-error"
                        }  cursor-pointer hover:scale-125  ease-in-out duration-150 `}
                    ></i>
                </span>
            </div>
        </div>
    );
};
