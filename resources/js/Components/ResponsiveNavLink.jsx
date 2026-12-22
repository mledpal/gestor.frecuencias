import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({ active = false, className = '', children, ...props }) {
    return (
        <Link
            {...props}
            className={`w-full flex items-start pl-3 pr-4 py-2 border-l-4 ${
                active
                    ? 'border-enlace text-texto bg-campo focus:text-texto'
                    : 'border-transparent text-rotulo hover:text-texto hover:bg-campo hover:border-escborde focus:text-texto focus:bg-campo focus:border-escborde'
            } text-base font-medium focus:outline-hidden transition duration-150 ease-in-out ${className}`}
        >
            {children}
        </Link>
    );
}
