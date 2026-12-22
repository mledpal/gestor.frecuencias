import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";
import { Acceso } from "@/Components/Acceso/Acceso";

export default function ForgotPassword({ status }) {
    return (
        <GuestLayout>
            <Head>
                <title>Recuperar Contraseña</title>
                <meta
                    name="description"
                    content="Recupera el acceso a tu cuenta de Gestor de Frecuencias."
                />
            </Head>
            <Acceso form="forgot" titulo="Recuperar contraseña" status={status} />
        </GuestLayout>
    );
}
