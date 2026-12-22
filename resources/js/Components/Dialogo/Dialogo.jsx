/**
 * Diálogo modal a pantalla completa. Sustituye al Dialog de
 * @material-tailwind/react, que no es compatible con React 19, manteniendo
 * su misma API (open/handler) y la misma base: @floating-ui/react.
 */

import {
    FloatingFocusManager,
    FloatingOverlay,
    FloatingPortal,
    useDismiss,
    useFloating,
    useInteractions,
    useRole,
    useTransitionStyles,
} from "@floating-ui/react";

export const Dialogo = ({
    open,
    handler,
    className = "",
    children,
    ...props
}) => {
    const { refs, context } = useFloating({
        open: Boolean(open),
        onOpenChange: handler,
    });

    const { getFloatingProps } = useInteractions([
        useRole(context),
        useDismiss(context),
    ]);

    const { isMounted, styles } = useTransitionStyles(context, {
        duration: 300,
        initial: { opacity: 0, transform: "translateY(-50px)" },
    });

    if (!isMounted) return null;

    return (
        <FloatingPortal>
            <FloatingOverlay
                lockScroll
                style={{
                    zIndex: 9999,
                    overflowX: "hidden",
                    background: "rgba(15, 18, 20, .55)",
                }}
            >
                <FloatingFocusManager context={context}>
                    <div
                        ref={refs.setFloating}
                        className={`relative text-base font-light leading-relaxed antialiased font-sans ${className}`}
                        style={styles}
                        {...getFloatingProps(props)}
                    >
                        {children}
                    </div>
                </FloatingFocusManager>
            </FloatingOverlay>
        </FloatingPortal>
    );
};
