export const Mobile = ({ setVista }) => {
    const clases =
        "tecla flex-1 min-h-[56px] p-2 border border-escborde rounded-md text-texto flex flex-col items-center justify-center gap-1";
    return (
        <header className="sticky top-0 z-10 w-full bg-chasis border-b border-escborde p-2 flex flex-row gap-2 select-none">
            <button type="button" className={clases} onClick={() => setVista("crear_contacto")}>
                <i className="fa-solid fa-plus"></i>
                <span className="text-center text-xs">Crear contacto</span>
            </button>
            <button type="button" className={clases} onClick={() => setVista("buscar_contacto")}>
                <i className="fa-solid fa-magnifying-glass"></i>
                <span className="text-center text-xs">Buscar contacto</span>
            </button>
            <button type="button" className={clases} onClick={() => setVista("filtros")}>
                <i className="fa-solid fa-filter"></i>
                <span className="text-center text-xs">Editar Filtros</span>
            </button>
        </header>
    );
};
