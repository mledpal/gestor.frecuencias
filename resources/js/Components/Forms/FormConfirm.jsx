import { useEffect } from "react";
import InputLabel from "../InputLabel";
import TextInput from "../TextInput";
import PrimaryButton from "../PrimaryButton";
import InputError from "../InputError";
import { useForm } from "@inertiajs/react";

export const FormConfirm = () => {

    const { data, setData, post, processing, errors, reset } = useForm({
        password: "",
    });

    useEffect(() => {
        return () => {
            reset("password");
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();

        post(route("password.confirm"));
    };

    return (
        <form onSubmit={submit}>
            <p className="text-rotulo">
                Zona segura. Confirma tu contraseña para continuar.
            </p>

            <div>
                <InputLabel htmlFor="password" value="Contraseña" />

                <TextInput
                    id="password"
                    type="password"
                    name="password"
                    value={data.password}
                    className="mt-1 block w-full"
                    isFocused={true}
                    onChange={(e) => setData("password", e.target.value)}
                />

                <InputError message={errors.password} className="mt-2" />
            </div>

            <PrimaryButton disabled={processing}>Confirmar</PrimaryButton>
        </form>
    );
};
