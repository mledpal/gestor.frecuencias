import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";

export default function Dashboard({ auth }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-texto leading-tight bg-colorbg">
                    Panel de Usuario
                </h2>
            }
        >
            <Head title="Panel de Usuario" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 max-desktop:px-8">
                    <div className="bg-panel overflow-hidden shadow-xs sm:rounded-lg">
                        <div className="p-6 text-texto">
                            ¡Estás logueado {auth.user.username}!
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
