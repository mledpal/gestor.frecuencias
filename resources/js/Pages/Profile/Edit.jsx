import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import DeleteUserForm from "./Partials/DeleteUserForm";
import UpdatePasswordForm from "./Partials/UpdatePasswordForm";
import UploadImage from "./Partials/UploadImage";
import UpdateProfileInformationForm from "./Partials/UpdateProfileInformationForm";
import UsuariosBloqueados from "./Partials/UsuariosBloqueados";
import UpdateLocalizacionForm from "./Partials/UpdateLocalizacionForm";
import { SelectorTema } from "@/Components/Temas/SelectorTema";
import { Head, Link } from "@inertiajs/react";

export default function Edit({ mustVerifyEmail, status, user, dosPasos }) {
    
    return (
        <AuthenticatedLayout
            user={user}
            header={
                <h2 className="font-semibold text-xl text-texto leading-tight">
                    Perfil de Usuario
                </h2>
            }
        >
            <Head title="Perfil" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 max-desktop:px-8 space-y-6">
                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <SelectorTema />
                    </div>

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <UpdateLocalizacionForm className="max-w-xl" />
                    </div>

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <UploadImage className="max-w-xl" />
                    </div>

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <h2 className="text-lg font-medium text-texto">
                            Verificación en dos pasos
                        </h2>
                        <p className="mt-1 mb-4 text-sm text-rotulo">
                            {dosPasos
                                ? "Activada. Al entrar se pide un código de tu app de autenticación."
                                : "Desactivada. Protege tu cuenta con un código de tu móvil además de la contraseña."}
                        </p>
                        <Link href={route("dos_pasos")} className="text-enlace">
                            {dosPasos ? "Gestionar" : "Activar"}
                        </Link>
                    </div>

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <UsuariosBloqueados />
                    </div>

                    <div className="p-4 sm:p-8 bg-panel border border-escborde sm:rounded-lg">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
