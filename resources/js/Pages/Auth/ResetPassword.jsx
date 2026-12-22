import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";
import { Acceso } from "@/Components/Acceso/Acceso";

export default function ResetPassword() {
    return (
        <GuestLayout>
            <Head title="Reiniciar Contraseña" />
            <Acceso form="reset" titulo="Nueva contraseña" />
        </GuestLayout>
    );
}
