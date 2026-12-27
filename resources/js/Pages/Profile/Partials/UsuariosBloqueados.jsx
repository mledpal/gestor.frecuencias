import { useEffect, useState } from "react";
import { Boton } from "@/Components/Boton/Boton";
import { pedir } from "@/Helpers/escuchas";

export default function UsuariosBloqueados() {
    const [usuarios, setUsuarios] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        pedir(route("bloqueados"))
            .then(({ cuerpo }) => setUsuarios(cuerpo))
            .catch((e) => setError(e.message));
    }, []);

    const desbloquear = (id) => {
        setError(null);
        pedir(route("usuario_desbloquear", { usuario: id }), "DELETE")
            .then(() => setUsuarios((lista) => lista.filter((u) => u.id !== id)))
            .catch((e) => setError(e.message));
    };

    return (
        <section className="max-w-xl">
            <h2 className="text-lg font-medium text-texto">
                Usuarios bloqueados
            </h2>
            <p className="mt-1 mb-4 text-sm text-rotulo">
                No ves lo que publican, ellos no ven lo tuyo y no podéis
                enviaros mensajes.
            </p>
            {error && (
                <p role="alert" className="mb-2 text-sm text-error">
                    {error}
                </p>
            )}
            {!usuarios && !error && <p className="text-rotulo">Cargando…</p>}
            {usuarios?.length === 0 && (
                <p className="text-sm text-texto">
                    No has bloqueado a nadie.
                </p>
            )}
            <ul>
                {usuarios?.map((u) => (
                    <li
                        key={u.id}
                        className="py-2 border-b border-escborde flex items-center gap-3 text-texto"
                    >
                        <img
                            src={u.photo}
                            alt=""
                            className="w-10 h-10 rounded-full"
                        />
                        <span className="grow min-w-0 truncate">
                            {u.username}
                        </span>
                        <Boton
                            onClick={() => desbloquear(u.id)}
                            className="tecla h-10 px-4 border border-escborde"
                        >
                            Desbloquear
                        </Boton>
                    </li>
                ))}
            </ul>
        </section>
    );
}
