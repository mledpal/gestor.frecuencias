import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import DeleteUserForm from "./Partials/DeleteUserForm";
import UpdatePasswordForm from "./Partials/UpdatePasswordForm";
import UploadImage from "./Partials/UploadImage";
import UpdateProfileInformationForm from "./Partials/UpdateProfileInformationForm";
import UpdateLocalizacionForm from "./Partials/UpdateLocalizacionForm";
import { SelectorTema } from "@/Components/Temas/SelectorTema";
import { Head } from "@inertiajs/react";

export default function Edit({ mustVerifyEmail, status, user }) {
    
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
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
