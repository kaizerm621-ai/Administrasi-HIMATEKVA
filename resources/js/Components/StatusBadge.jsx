export default function StatusBadge({ children, className = '' }) {
    return (
        <span className={`app-badge rounded-full px-2.5 py-0.5 ${className}`}>
            {children}
        </span>
    );
}
