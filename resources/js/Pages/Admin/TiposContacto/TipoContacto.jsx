export const TipoContacto = ({ t, delTipo, editTipo }) => {
    return (
        <div
            key={t.id}
            className={`w-full bg-panel border-b border-escborde flex flex-row items-center justify-between px-5 h-[60px]`}
        >
            <span className="w-2/5 flex items-center gap-3">
                <span
                    className={`w-4 h-4 shrink-0 rounded-sm bg-${t.color}`}
                    aria-hidden="true"
                />
                {t.nombre}
            </span>
            <span
                className={`w-2/5 h-full flex items-center justify-center p-2`}
            >
                {t.color}
            </span>
            <div className="w-1/5 flex flex-col h-full items-center justify-around">
                <i
                    className="fa-solid fa-pencil text-texto hover:scale-150 duration-200 cursor-pointer"
                    onClick={() => {
                        editTipo(t);
                    }}
                ></i>
                <i
                    className="fa-solid fa-trash-can text-error hover:scale-150 duration-200 cursor-pointer"
                    onClick={() => {
                        delTipo(t.id);
                    }}
                ></i>
            </div>
        </div>
    );
};
