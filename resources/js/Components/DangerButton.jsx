export default function DangerButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-rose-600 px-4 text-xs font-bold text-white shadow-[0_10px_22px_-10px_rgba(225,29,72,0.55)] transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-60 ' +
                className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
