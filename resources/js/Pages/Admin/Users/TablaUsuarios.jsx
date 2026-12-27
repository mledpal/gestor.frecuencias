import { CabeceraOrden } from "@/Components/Orden/CabeceraOrden";
import { formatearEscucha } from "@/Helpers/escuchas";
import { CAMPOS_USUARIO } from "@/Helpers/filtrosUsuarios";
import { AccionesUsuario } from "./AccionesUsuario";
import { AvisoDenuncias } from "./AvisoDenuncias";

const COLUMNAS = ["nombre", "localidad", "contactos", "registro", "conexion"];

/** Usuarios en tabla, alternativa a las tarjetas en pantallas grandes. */
export const TablaUsuarios = ({
    usuarios,
    orden,
    ordenarPor,
    verDenuncias,
    acciones,
}) => (
    <div className="mx-4 rounded-lg border border-escborde bg-panel overflow-x-auto">
        <table className="w-full text-left text-sm">
            <thead className="text-rotulo">
                <tr className="border-b border-escborde">
                    {COLUMNAS.map((campo) => (
                        <CabeceraOrden
                            key={campo}
                            campo={campo}
                            etiqueta={CAMPOS_USUARIO[campo]}
                            orden={orden}
                            ordenarPor={ordenarPor}
                        />
                    ))}
                    <th scope="col" className="px-4 py-3 font-medium">
                        Acciones
                    </th>
                </tr>
            </thead>
            <tbody>
                {usuarios.map((u) => (
                    <tr key={u.id} className="border-b border-escborde">
                        <th scope="row" className="px-4 py-2 font-normal">
                            <span className="flex items-center gap-3">
                                <img
                                    src={u.photo}
                                    alt=""
                                    className="w-10 h-10 shrink-0 rounded-full object-cover"
                                />
                                <span className="flex flex-col">
                                    <span className="font-semibold">
                                        {u.username}
                                        {u.indicativo && (
                                            <span className="font-normal text-rotulo">
                                                {" "}
                                                {u.indicativo}
                                            </span>
                                        )}
                                    </span>
                                    <span className="text-xs text-rotulo">
                                        {u.email}
                                    </span>
                                </span>
                                <AvisoDenuncias
                                    total={u.denuncias_pendientes_count}
                                    onClick={verDenuncias}
                                />
                            </span>
                        </th>
                        <td className="px-4 py-2">
                            {u.localizacion?.localidad}
                        </td>
                        <td className="px-4 py-2 tabular-nums">
                            {u.contactos_count}
                        </td>
                        <td className="px-4 py-2 tabular-nums whitespace-nowrap">
                            {formatearEscucha(u.created_at).slice(0, 10)}
                        </td>
                        <td className="px-4 py-2 tabular-nums whitespace-nowrap">
                            {formatearEscucha(u.conectado_en)}
                            <span className="block text-xs text-rotulo">
                                {u.aviso_inactividad_en
                                    ? `Avisado el ${formatearEscucha(u.aviso_inactividad_en).slice(0, 10)}`
                                    : u.ip}
                            </span>
                        </td>
                        <td className="px-4 py-2">
                            <AccionesUsuario user={u} {...acciones} />
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);
