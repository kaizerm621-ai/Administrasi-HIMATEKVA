export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={'app-btn-primary ' + className}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
