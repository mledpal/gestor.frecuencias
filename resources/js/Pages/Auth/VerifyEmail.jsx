import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";
import { Acceso } from "@/Components/Acceso/Acceso";

export default function VerifyEmail({ status }) {
    return (
        <GuestLayout>
            <Head title="Verificar email" />
            <Acceso form="verify" titulo="Verificar correo" status={status} />
        </GuestLayout>
    );
}
