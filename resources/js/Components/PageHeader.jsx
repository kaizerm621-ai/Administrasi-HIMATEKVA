export default function PageHeader({ title, subtitle, badge, actions, children }) {
    return (
        <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="app-page-title">{title}</h1>
                    {badge}
                </div>
                {subtitle && <p className="app-page-subtitle">{subtitle}</p>}
            </div>
            {(actions || children) && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
                    {actions}
                    {children}
                </div>
            )}
        </div>
    );
}
