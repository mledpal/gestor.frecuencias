import PrimaryButton from "../PrimaryButton";
import { Link, useForm } from "@inertiajs/react";

export const FormVerify = ({ status }) => {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route("verification.send"));
    };

    return (
        <form onSubmit={submit}>
            <p className="text-rotulo">
                Te hemos enviado un enlace de verificación a tu correo. Si no
                lo has recibido, podemos reenviarlo.
            </p>

            {status === "verification-link-sent" && (
                <p className="text-texto">
                    Se ha enviado un nuevo enlace de verificación.
                </p>
            )}

            <PrimaryButton disabled={processing}>
                Reenviar verificación
            </PrimaryButton>

            <div className="acceso-enlaces">
                <Link
                    href={route("logout")}
                    method="post"
                    as="button"
                    className="enlace"
                >
                    Desconectar
                </Link>
            </div>
        </form>
    );
};
