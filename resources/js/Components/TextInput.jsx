import { forwardRef, useEffect, useRef } from "react";

export default forwardRef(function TextInput(
    { type = "text", className = "", isFocused = false, ...props },
    ref
) {
    const input = ref ? ref : useRef();

    useEffect(() => {
        if (isFocused) {
            input.current.focus();
        }
    }, []);

    return (
        <input
            {...props}
            type={type}
            className={
                "border border-escborde text-campotexto bg-campo shadow-hundido focus:border-enlace focus:ring-1 focus:ring-enlace rounded-md " +
                className
            }
            ref={input}
            autoComplete="off"
        />
    );
});
