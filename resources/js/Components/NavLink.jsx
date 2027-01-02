import { Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-semibold leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ' +
                (active
                    ? 'border-[#2563EB] text-[#0F2357]'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900') +
                className
            }
        >
            {children}
        </Link>
    );
}
