import { FormForgot } from "./FormForgot";
import { FormLogin } from "./FormLogin";
import { FormRegister } from "./FormRegister";
import { FormReset } from "./FormReset";
import { FormConfirm } from "./FormConfirm";
import { FormVerify } from "./FormVerify";

export const SelectForm = ({ form, status }) => {
    switch (form) {
        case "register":
            return (
                <FormRegister status={status} />
            );
        case "login":
            return (
                <FormLogin status={status} />
            );
        case "forgot":
            return (
                <FormForgot status={status} />
            );
        case "reset":
            return <FormReset status={status} />;
        case "confirm":
            return <FormConfirm />;
        case "verify":
            return <FormVerify status={status} />;
        default:
            return null;
    }
};
