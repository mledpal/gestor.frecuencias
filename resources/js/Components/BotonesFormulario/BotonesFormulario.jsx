/**
 * Componente que renderiza botones para formularios
 */


import { Boton } from "../Boton/Boton";

export const BotonesFormulario = ({
    actionApply,
    textApply,
    iconApply,
    actionSubmit,
    textSubmit,
    iconSubmit,
    actionReset,
    textReset,
    resetPeligroso,
    iconReset,
    actionExit,
    iconExit,
    textExit,
    classBtn,
    classText,
}) => {
    const classButtons = `min-w-[92px] h-[40px] px-3 ${classBtn ?? ""}`;

    return (
        <>
            {actionSubmit ? (
                <Boton
                    onClick={actionSubmit}
                    className={`${classButtons} accion`}
                >
                    <span className={`${classText ?? ""}`}>
                        {textSubmit ? textSubmit : "Enviar"}
                        <i
                            className={`ml-2 fa-solid ${
                                iconSubmit ? iconSubmit : "fa-paper-plane"
                            }`}
                        ></i>
                    </span>
                </Boton>
            ) : (
                ""
            )}

            {actionReset ? (
                <Boton
                    onClick={actionReset}
                    className={`${classButtons} tecla border border-escborde ${
                        resetPeligroso ? "text-error" : "text-texto"
                    }`}
                >
                    <span className={`${classText ?? ""}`}>
                        {textReset ? textReset : "Reset"}
                        <i
                            className={`ml-2 fa-solid ${
                                iconReset ? iconReset : "fa-trash"
                            }`}
                        />
                    </span>
                </Boton>
            ) : (
                ""
            )}

            {actionExit ? (
                <Boton
                    onClick={actionExit}
                    className={`${classButtons} tecla border border-escborde text-texto`}
                >
                    <span className={`${classText ?? ""}`}>
                        {textExit ? textExit : "Cerrar"}
                        <i
                            className={`ml-2 fa-solid ${
                                iconExit ? iconExit : "fa-door-open"
                            }`}
                        ></i>
                    </span>
                </Boton>
            ) : (
                ""
            )}

            {actionApply ? (
                <Boton
                    onClick={actionApply}
                    className={`${classButtons} accion`}
                >
                    <span className={`${classText ?? ""}`}>
                        {textApply ? textApply : "Aplicar"}
                        <i
                            className={`ml-2 fa-solid ${
                                iconApply ? iconApply : "fa-check"
                            }`}
                        ></i>
                    </span>
                </Boton>
            ) : (
                ""
            )}
        </>
    );
};
