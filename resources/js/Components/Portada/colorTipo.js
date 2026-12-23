/**
 * Color del tipo de contacto (guardado en BD como "red-600") aclarado para
 * que se distinga sobre el fondo oscuro del display.
 */
export const colorTipo = (tipo) =>
    tipo?.color
        ? `color-mix(in oklab, var(--color-${tipo.color}) 65%, white)`
        : "var(--esc-lcd-on)";
