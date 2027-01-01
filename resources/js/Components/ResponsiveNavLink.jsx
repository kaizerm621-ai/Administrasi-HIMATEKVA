import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={`flex w-full items-start border-l-[3px] py-2 pe-4 ps-3 ${
                active
                    ? 'border-[#2563EB] bg-blue-50 text-[#0F2357]'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
            } text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${className}`}
        >
            {children}
        </Link>
    );
}
