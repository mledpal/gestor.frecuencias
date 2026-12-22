import { Head } from "@inertiajs/react";
import GuestLayout from "@/Layouts/GuestLayout";
import { Acceso } from "@/Components/Acceso/Acceso";

export default function Login({ status }) {
    return (
        <GuestLayout>
            <Head>
                <title>Iniciar Sesión</title>
                <meta
                    name="description"
                    content="Accede a tu cuenta en Gestor de Frecuencias para consultar tus contactos de radioaficionado, repetidores y frecuencias compartidas."
                />
            </Head>
            <Acceso form="login" titulo="Entrar" status={status} />
        </GuestLayout>
    );
}
