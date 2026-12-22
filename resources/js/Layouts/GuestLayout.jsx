export default function Guest({ children }) {
    return (
        <div className="w-full min-h-screen bg-chasis text-texto font-sans overflow-x-hidden">
            {children}
        </div>
    );
}
