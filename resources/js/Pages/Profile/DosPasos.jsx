import { Head, Link, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { ActivarDosPasos } from "./Partials/ActivarDosPasos";
import { CodigosRecuperacion } from "./Partials/CodigosRecuperacion";
import { GestionarDosPasos } from "./Partials/GestionarDosPasos";

export default function DosPasos({
    activo,
    obligatorio,
    qr,
    secreto,
    codigos,
    codigosRestantes,
}) {
    const { auth } = usePage().props;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-texto leading-tight">
                    Verificación en dos pasos
                </h2>
            }
        >
            <Head title="Verificación en dos pasos" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 max-desktop:px-8 space-y-6">
                    {codigos && (
                        <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                            <CodigosRecuperacion codigos={codigos} />
                        </div>
                    )}

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        {activo ? (
                            <GestionarDosPasos
                                obligatorio={obligatorio}
                                codigosRestantes={codigosRestantes}
                            />
                        ) : (
                            <ActivarDosPasos
                                obligatorio={obligatorio}
                                qr={qr}
                                secreto={secreto}
                            />
                        )}
                    </div>

                    {(activo || !obligatorio) && (
                        <Link
                            href={route("profile.edit")}
                            className="inline-block text-enlace px-4 sm:px-0"
                        >
                            Volver al perfil
                        </Link>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
