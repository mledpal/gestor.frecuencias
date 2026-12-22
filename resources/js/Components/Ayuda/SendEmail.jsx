export const SendEmail = () => {
    const handleEmailClick = () => {
        const email = "web@radioescucha.es";
        const subject = "Ayuda desde www.radioescucha.es";
        const body = "";

        window.location.href = `mailto:${email}?subject=${encodeURIComponent(
            subject
        )}&body=${encodeURIComponent(body)}`;
    };

    return (
        <div className="w-full flex items-center justify-center">
            <button
                className="px-4 py-2 accion   rounded-xl  transition-all duration-300 ease-in-out "
                onClick={handleEmailClick}
            >
                <i class="fa-regular fa-envelope mr-2"></i>Enviar e-mail
            </button>
        </div>
    );
};
