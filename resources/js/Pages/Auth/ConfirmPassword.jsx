import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";
import { Acceso } from "@/Components/Acceso/Acceso";

export default function ConfirmPassword() {
    return (
        <GuestLayout>
            <Head title="Confirmar contraseña" />
            <Acceso form="confirm" titulo="Confirmar contraseña" />
        </GuestLayout>
    );
}
