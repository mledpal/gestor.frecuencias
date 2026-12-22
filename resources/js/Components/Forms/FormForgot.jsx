import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import TextInput from "@/Components/TextInput";
import { Link, useForm } from "@inertiajs/react";

export const FormForgot = ({ status }) => {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("password.email"));
    };

    return (
        <form onSubmit={submit}>
            {status && <p className="text-texto">{status}</p>}

            <div className="acceso-pareja">
                <div>
                    <InputLabel htmlFor="email" value="Correo electrónico" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="email"
                        onChange={(e) => setData("email", e.target.value)}
                        required
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>
            </div>

            <PrimaryButton disabled={processing}>
                Enviar enlace
            </PrimaryButton>

            <div className="acceso-enlaces">
                <Link
                    href={route("register")}
                    className="enlace"
                >
                    Crear cuenta
                </Link>

                <Link
                    href={route("login")}
                    className="enlace"
                >
                    Ya tengo cuenta
                </Link>
            </div>
        </form>
    );
};
