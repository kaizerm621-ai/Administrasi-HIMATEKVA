import HimatekvaLogo from '@/Components/HimatekvaLogo';
import ToastHost from '@/Components/Toast';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const ROLE_LABELS = {
    ketua: 'Ketua',
    sekretaris_umum: 'Sekretaris Umum',
    sekretaris_panitia: 'Sekretaris Panitia',
    bidang: 'Bidang',
    bendahara: 'Bendahara',
    pengurus: 'Pengurus',
};

function getInitials(name) {
    if (!name) return 'HK';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

function NavIcon({ name, className = 'h-4 w-4' }) {
    switch (name) {
        case 'dashboard':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
            );
        case 'persuratan':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            );
        case 'arsip':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
            );
        case 'laporan':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            );
        case 'organisasi':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            );
        default:
            return null;
    }
}

export default function AuthenticatedLayout({ header, children }) {
    const { auth, activePeriod } = usePage().props;
    const user = auth?.user;
    const assignment = auth?.assignment;
    const periodLabel = activePeriod?.nama
        ? activePeriod.nama.replace('/', '–')
        : null;

    const isAdmin = Boolean(
        auth?.is_admin ||
            (user?.status !== 'nonaktif' &&
                assignment &&
                (assignment.admin === true ||
                    assignment.peran === 'sekretaris_umum' ||
                    assignment.peran === 'admin')),
    );
    const canViewReports = isAdmin || assignment?.peran === 'ketua';

    const roleLabel = assignment?.peran
        ? ROLE_LABELS[assignment.peran] ?? assignment.peran
        : 'Tanpa Penugasan';

    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!sidebarOpen) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setSidebarOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [sidebarOpen]);

    const mainMenu = [
        {
            name: 'Dashboard',
            href: route('dashboard'),
            active: route().current('dashboard'),
            icon: 'dashboard',
        },
    ];

    const adminMenu = [
        {
            name: 'Persuratan',
            href: route('persuratan.index'),
            active: route().current('persuratan.*'),
            icon: 'persuratan',
        },
        {
            name: 'Arsip Digital',
            href: route('arsip.index'),
            active: route().current('arsip.*'),
            icon: 'arsip',
        },
        ...(canViewReports
            ? [
                  {
                      name: 'Laporan Agenda',
                      href: route('laporan.index'),
                      active: route().current('laporan.*'),
                      icon: 'laporan',
                  },
              ]
            : []),
        ...(isAdmin
            ? [
                  {
                      name: 'Organisasi & Pengaturan',
                      href: route('organisasi.index'),
                      active: route().current('organisasi.*'),
                      icon: 'organisasi',
                  },
              ]
            : []),
    ];

    const renderNavLink = (item) => (
        <Link
            key={item.name}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`group flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                item.active
                    ? 'bg-[#EFF6FF] font-semibold text-[#2563EB]'
                    : 'font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
        >
            <NavIcon
                name={item.icon}
                className={`h-[18px] w-[18px] shrink-0 ${
                    item.active
                        ? 'text-[#2563EB]'
                        : 'text-slate-500 group-hover:text-slate-800'
                }`}
            />
            <span className="truncate">{item.name}</span>
        </Link>
    );

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-[#F8FAFC] text-slate-900">
            {/* Brand */}
            <div className="px-5 pt-6 pb-5">
                <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-sm ring-1 ring-slate-200">
                        <HimatekvaLogo className="h-full w-full" />
                    </span>
                    <div className="min-w-0">
                        <div className="truncate text-[15px] font-extrabold tracking-[-0.025em] text-slate-900">
                            HIMATEKVA
                        </div>
                        <div className="truncate text-[11px] font-medium text-slate-500">
                            FKIP Univ. Sulawesi Barat
                        </div>
                    </div>
                </div>
                {periodLabel && (
                    <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 tabular-nums">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Periode {periodLabel}
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-6 overflow-y-auto px-3.5 py-2">
                <div>
                    <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                        Menu Utama
                    </div>
                    <div className="space-y-1">
                        {mainMenu.map(renderNavLink)}
                    </div>
                </div>

                <div>
                    <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                        Administrasi
                    </div>
                    <div className="space-y-1">
                        {adminMenu.map(renderNavLink)}
                    </div>
                </div>
            </nav>

            {/* Footer User Profile + Logout */}
            <div className="border-t border-slate-200 p-3.5">
                <div className="flex items-center justify-between gap-2 rounded-xl px-1 py-1.5">
                    <Link
                        href={route('profile.edit')}
                        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-slate-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-extrabold text-slate-700">
                            {getInitials(user?.name)}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900">
                                {user?.name}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                                {roleLabel}
                            </p>
                        </div>
                    </Link>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        title="Keluar"
                        aria-label="Keluar"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                    >
                        <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F5F7FA] text-slate-900">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="relative flex w-64 max-w-xs flex-1 flex-col border-r border-slate-200 bg-[#F8FAFC] shadow-2xl">
                        <SidebarContent />
                    </div>
                </div>
            )}

            {/* Desktop full-height sidebar */}
            <aside className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200">
                <SidebarContent />
            </aside>

            {/* Main content area */}
            <div className="flex min-h-screen flex-col lg:pl-64">
                {/* Mobile header bar */}
                <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-[#F8FAFC] px-4 text-slate-900 lg:hidden">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
                        aria-label="Buka menu navigasi"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <span className="text-sm font-extrabold tracking-[-0.02em] text-slate-900">
                        HIMATEKVA
                    </span>
                    <div className="w-9" />
                </div>

                <main className="min-w-0 flex-1 px-4 py-4 sm:px-8 sm:py-6 lg:py-7">
                    <div className="mx-auto min-w-0 max-w-[1360px] space-y-4 sm:space-y-5">
                        {header && <div>{header}</div>}
                        {children}
                    </div>
                </main>
            </div>

            {/* Global toast notifications (flash server + peristiwa klien) */}
            <ToastHost />
        </div>
    );
}
