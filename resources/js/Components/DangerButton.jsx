import { useTeclaFisica } from "@/hooks/useTeclaFisica";

export default function DangerButton({ className = '', disabled, children, ...props }) {
    const tecla = useTeclaFisica({ silencio: disabled });

    return (
        <button
            {...props}
            {...tecla}
            className={
                `tecla inline-flex items-center px-4 py-2 bg-linear-to-b from-[#94402f] to-[#7d3324] border border-escborde rounded-md font-semibold text-sm text-white hover:brightness-110 focus:outline-hidden focus:ring-2 focus:ring-error focus:ring-offset-2 focus:ring-offset-chasis transition ease-in-out duration-150 ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
