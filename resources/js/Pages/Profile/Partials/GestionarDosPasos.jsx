import { useForm } from "@inertiajs/react";
import DangerButton from "@/Components/DangerButton";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import SecondaryButton from "@/Components/SecondaryButton";
import TextInput from "@/Components/TextInput";

export const GestionarDosPasos = ({ obligatorio, codigosRestantes }) => {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: "",
    });

    const enviar = (ruta) =>
        post(route(ruta), { onFinish: () => reset("password") });

    return (
        <section className="max-w-xl">
            <h2 className="text-lg font-medium text-texto">Está activada</h2>
            <p className="mt-1 text-sm text-rotulo">
                Te quedan {codigosRestantes} códigos de recuperación. Si generas
                otros, los anteriores dejan de valer.
            </p>
            <p className="mt-1 text-sm text-rotulo">
                {obligatorio
                    ? "Para cambiar de móvil, empieza de nuevo: tendrás que escanear otro código antes de seguir."
                    : "Para cambiar de móvil, desactívala y vuelve a activarla."}
            </p>

            <form onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-6">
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

                <div className="flex flex-wrap gap-4">
                    <SecondaryButton
                        disabled={processing}
                        onClick={() => enviar("dos_pasos.codigos")}
                    >
                        Generar códigos nuevos
                    </SecondaryButton>
                    <DangerButton
                        type="button"
                        disabled={processing}
                        onClick={() => enviar("dos_pasos.desactivar")}
                    >
                        {obligatorio ? "Cambiar de móvil" : "Desactivar"}
                    </DangerButton>
                </div>
            </form>
        </section>
    );
};
