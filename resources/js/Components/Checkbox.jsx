import "../../css/Switch.css";

export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={className}
        />
    );
}
