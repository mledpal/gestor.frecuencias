import { useForm } from "@inertiajs/react";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import TextInput from "@/Components/TextInput";

export const ActivarDosPasos = ({ obligatorio, qr, secreto }) => {
    const { data, setData, post, processing, errors, reset } = useForm({
        codigo: "",
        password: "",
    });

    const activar = (e) => {
        e.preventDefault();
        post(route("dos_pasos.activar"), {
            onError: (errores) =>
                reset(...["codigo", "password"].filter((c) => errores[c])),
        });
    };

    return (
        <section className="max-w-xl">
            {obligatorio && (
                <p className="mb-4 font-medium text-texto">
                    Tu cuenta es de administrador: tienes que activar la
                    verificación en dos pasos para seguir usando la aplicación.
                </p>
            )}

            <ol className="list-decimal pl-5 space-y-2 text-sm text-rotulo">
                <li>
                    Abre tu app de autenticación (Google Authenticator, Authy,
                    Microsoft Authenticator...) y escanea este código.
                </li>
                <li>Escribe abajo el código de 6 cifras que te muestre.</li>
            </ol>

            <img
                src={qr}
                alt="Código QR para la app de autenticación"
                width="220"
                height="220"
                className="my-6 rounded-md"
            />

            <p className="text-sm text-rotulo">
                ¿No puedes escanearlo? Escribe esta clave en la app:
            </p>
            <code className="block mt-1 text-texto break-all select-all">
                {secreto.match(/.{1,4}/g).join(" ")}
            </code>

            <form onSubmit={activar} className="mt-6 space-y-6">
                <div>
                    <InputLabel htmlFor="codigo" value="Código de 6 cifras" />
                    <TextInput
                        id="codigo"
                        inputMode="numeric"
                        value={data.codigo}
                        onChange={(e) => setData("codigo", e.target.value)}
                        className="mt-1 block w-full"
                    />
                    <InputError message={errors.codigo} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Tu contraseña" />
                    <TextInput
                        id="password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData("password", e.target.value)}
                        className="mt-1 block w-full"
                    />
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <p className="text-sm text-rotulo">
                    Al activarla se cerrará la sesión de la app móvil y dejarán
                    de valer los accesos recordados en otros equipos.
                </p>

                <PrimaryButton disabled={processing}>Activar</PrimaryButton>
            </form>
        </section>
    );
};
