import { useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import InputLabel from "../InputLabel";
import TextInput from "../TextInput";
import PrimaryButton from "../PrimaryButton";
import InputError from "../InputError";

export const FormDosPasos = () => {
    const [recuperacion, setRecuperacion] = useState(false);
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({ codigo: "" });

    const submit = (e) => {
        e.preventDefault();
        post(route("dos_pasos.reto"), { onError: () => reset("codigo") });
    };

    const cambiarTipo = () => {
        setRecuperacion(!recuperacion);
        reset("codigo");
        clearErrors();
    };

    return (
        <form onSubmit={submit}>
            <p className="text-rotulo">
                {recuperacion
                    ? "Escribe uno de tus códigos de recuperación. Cada uno sirve una sola vez."
                    : "Escribe el código de 6 cifras que muestra tu app de autenticación."}
            </p>

            <div>
                <InputLabel
                    htmlFor="codigo"
                    value={recuperacion ? "Código de recuperación" : "Código"}
                />

                <TextInput
                    key={recuperacion ? "recuperacion" : "totp"}
                    id="codigo"
                    name="codigo"
                    inputMode={recuperacion ? "text" : "numeric"}
                    value={data.codigo}
                    className="mt-1 block w-full"
                    isFocused={true}
                    onChange={(e) => setData("codigo", e.target.value)}
                />

                <InputError message={errors.codigo} className="mt-2" />
            </div>

            <PrimaryButton disabled={processing}>Verificar</PrimaryButton>

            <div className="acceso-enlaces">
                <button type="button" className="enlace" onClick={cambiarTipo}>
                    {recuperacion
                        ? "Usar la app de autenticación"
                        : "Usar un código de recuperación"}
                </button>

                <Link href={route("login")} className="enlace">
                    Volver
                </Link>
            </div>
        </form>
    );
};
