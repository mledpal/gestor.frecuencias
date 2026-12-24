import { useEffect } from "react";
import InputLabel from "../InputLabel";
import TextInput from "../TextInput";
import Checkbox from "../Checkbox";
import PrimaryButton from "../PrimaryButton";
import { Link, useForm } from "@inertiajs/react";
import InputError from "../InputError";


export const FormLogin = ({ status }) => {

    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    useEffect(() => {
        return () => {
            reset("password");
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();

        post(route("login"));
    };

    return (
        <form onSubmit={submit}>
            {status && <p className="text-texto">{status}</p>}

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
                />

                <InputError message={errors.email} className="mt-2" />
            </div>

            <div>
                <InputLabel htmlFor="password" value="Contraseña" />

                <TextInput
                    id="password"
                    type="password"
                    name="password"
                    value={data.password}
                    className="mt-1 block w-full"
                    autoComplete="current-password"
                    onChange={(e) => setData("password", e.target.value)}
                />

                <InputError message={errors.password} className="mt-2" />
            </div>

            <div>
                <label className="acceso-recordar">
                    <Checkbox
                        name="remember"
                        checked={data.remember}
                        onChange={(e) => setData("remember", e.target.checked)}
                    />
                    <span className="text-rotulo">
                        Recordarme 7 días en este equipo
                    </span>
                </label>
            </div>

            <PrimaryButton disabled={processing}>
                Entrar
            </PrimaryButton>

            <div className="acceso-enlaces">
                <Link
                    href={route("password.request")}
                    className="enlace"
                >
                    He olvidado la contraseña
                </Link>

                <Link
                    href={route("register")}
                    className="enlace"
                >
                    Crear cuenta
                </Link>
            </div>
        </form>
    );
};
