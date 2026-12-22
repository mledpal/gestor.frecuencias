import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";
import { Acceso } from "@/Components/Acceso/Acceso";

export default function Register() {
    return (
        <GuestLayout>
            <Head>
                <title>Crear Cuenta</title>
                <meta
                    name="description"
                    content="Únete a la comunidad de radioaficionados de Gestor de Frecuencias. Registra tus contactos, comparte frecuencias y conecta con otros radioescuchas."
                />
            </Head>
            <Acceso form="register" titulo="Crear cuenta" />
        </GuestLayout>
    );
}
