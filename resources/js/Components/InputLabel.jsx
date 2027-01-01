export default function InputLabel({
    value,
    className = '',
    children,
    ...props
}) {
    return (
        <label {...props} className={'app-label ' + className}>
            {value ? value : children}
        </label>
    );
}
