import { Switch } from "../Switch";

export const CuadroFiltros = ({
    filtros,
    handleCheck,
    listaFiltros,
    handlerCheckUncheck,
}) => (
    <div
        id="cuadroFiltros"
        className="w-full px-4 pb-4 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-10 gap-y-2 text-sm"
    >
        {listaFiltros.map(({ label, key }) => (
            <div className="flex items-center justify-between" key={key}>
                <span>{label}</span>
                <Switch
                    name={key}
                    handleCheck={(e) => handleCheck(e, key)}
                    checked={filtros[key]}
                    className="cursor-pointer"
                />
            </div>
        ))}
        <button
            type="button"
            className="tecla h-10 px-3 rounded-md border border-escborde"
            onClick={handlerCheckUncheck}
        >
            Marcar o desmarcar todos
        </button>
    </div>
);
