import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";
import { Acceso } from "@/Components/Acceso/Acceso";

export default function RetoDosPasos() {
    return (
        <GuestLayout>
            <Head title="Verificación en dos pasos" />
            <Acceso form="dos_pasos" titulo="Verificación en dos pasos" />
        </GuestLayout>
    );
}
