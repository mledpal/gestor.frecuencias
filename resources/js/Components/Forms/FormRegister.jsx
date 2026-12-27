import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import TextInput from "@/Components/TextInput";
import { Link, useForm } from "@inertiajs/react";
import { useEffect } from "react";

export const FormRegister = () => {
    const { data, setData, post, processing, errors, reset } = useForm({
        username: "",
        nombre: "",
        apellidos: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    useEffect(() => {
        return () => {
            reset("password", "password_confirmation");
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route("register"));
    };

    const handleInputChange = (fieldName, value) => {
        setData({
            ...data,
            [fieldName]: value,
        });
    };

    return (
        <form onSubmit={submit}>
            <div className="acceso-pareja">
                <div>
                    <InputLabel htmlFor="username" value="Usuario" />

                    <TextInput
                        id="username"
                        name="username"
                        value={data.username}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) =>
                            handleInputChange("username", e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.username}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Correo electrónico" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="email"
                        onChange={(e) =>
                            handleInputChange("email", e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.email}
                        className="mt-2"
                    />
                </div>
            </div>

            <div className="acceso-pareja">
                <div>
                    <InputLabel htmlFor="nombre" value="Nombre" />

                    <TextInput
                        id="nombre"
                        name="nombre"
                        value={data.nombre}
                        className="mt-1 block w-full"
                        autoComplete="nombre"
                        onChange={(e) =>
                            handleInputChange("nombre", e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.nombre}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel htmlFor="apellidos" value="Apellidos" />

                    <TextInput
                        id="apellidos"
                        name="apellidos"
                        value={data.apellidos}
                        className="mt-1 block w-full"
                        autoComplete="apellidos"
                        onChange={(e) =>
                            handleInputChange("apellidos", e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.apellidos}
                        className="mt-2"
                    />
                </div>
            </div>

            <div className="acceso-pareja">
                <div>
                    <InputLabel htmlFor="password" value="Contraseña" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) =>
                            handleInputChange("password", e.target.value)
                        }
                        required
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Repita la contraseña"
                    />

                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) =>
                            handleInputChange(
                                "password_confirmation",
                                e.target.value
                            )
                        }
                        required
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>
            </div>

            <p className="acceso-legal">
                Al crear la cuenta aceptas las{" "}
                <a
                    href={route("normas")}
                    target="_blank"
                    rel="noreferrer"
                    className="enlace"
                >
                    normas de uso
                </a>{" "}
                y la{" "}
                <a
                    href={route("privacidad")}
                    target="_blank"
                    rel="noreferrer"
                    className="enlace"
                >
                    política de privacidad
                </a>
                .
            </p>

            <PrimaryButton disabled={processing}>
                Crear cuenta
            </PrimaryButton>

            <div className="acceso-enlaces">
                <Link
                    href={route("password.request")}
                    className="enlace"
                >
                    He olvidado la contraseña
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
