import { useTeclaFisica } from "@/hooks/useTeclaFisica";

export default function PrimaryButton({
    className = "",
    disabled,
    children,
    ...props
}) {
    const tecla = useTeclaFisica({ silencio: disabled });

    return (
        <button
            {...props}
            {...tecla}
            className={
                `accion inline-flex items-center px-5 py-2.5 rounded-md font-semibold text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace transition duration-150 ${
                    disabled && "opacity-25"
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
