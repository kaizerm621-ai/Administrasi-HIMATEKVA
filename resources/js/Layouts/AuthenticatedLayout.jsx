import Dropdown from '@/Components/Dropdown';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

const ROLE_LABELS = {
    ketua: 'Ketua',
    sekretaris_umum: 'Sekretaris Umum',
    sekretaris_panitia: 'Sekretaris Panitia',
    bidang: 'Bidang',
    bendahara: 'Bendahara',
    pengurus: 'Pengurus',
};

function NavIcon({ name, className = 'h-5 w-5' }) {
    switch (name) {
        case 'dashboard':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            );
        case 'persuratan':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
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
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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

    const isAdmin = Boolean(
        user?.status === 'aktif' &&
            assignment &&
            (assignment.admin || assignment.peran === 'sekretaris_umum'),
    );

    const roleLabel = assignment?.peran
        ? ROLE_LABELS[assignment.peran] ?? assignment.peran
        : 'Tanpa Penugasan';

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        {
            name: 'Dashboard',
            href: route('dashboard'),
            active: route().current('dashboard'),
            icon: 'dashboard',
        },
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
        {
            name: 'Laporan Agenda',
            href: route('laporan.index'),
            active: route().current('laporan.*'),
            icon: 'laporan',
        },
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

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-white">
            <div className="flex h-16 items-center gap-3 border-b border-slate-200/80 px-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
                    HK
                </div>
                <div className="min-w-0">
                    <div className="truncate text-sm font-bold tracking-tight text-slate-900">
                        HIMATEKVA
                    </div>
                    <div className="truncate text-[11px] font-medium text-slate-500">
                        Sistem Administrasi
                    </div>
                </div>
            </div>

            <div className="px-4 pt-5 pb-2">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Periode Aktif
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-slate-800">
                            {activePeriod?.nama ?? 'Belum Ditentukan'}
                        </span>
                        {activePeriod && (
                            <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                Aktif
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-4">
                {navigation.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                            item.active
                                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                        }`}
                    >
                        <NavIcon
                            name={item.icon}
                            className={`h-5 w-5 shrink-0 transition-colors ${
                                item.active
                                    ? 'text-indigo-600'
                                    : 'text-slate-400 group-hover:text-slate-600'
                            }`}
                        />
                        <span className="truncate">{item.name}</span>
                    </Link>
                ))}
            </nav>

            <div className="border-t border-slate-200/80 p-4">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                        {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                            {user?.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            {roleLabel}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="relative flex w-72 max-w-xs flex-1 flex-col border-r border-slate-200 bg-white shadow-xl">
                        <SidebarContent />
                    </div>
                </div>
            )}

            {/* Desktop full-height sidebar */}
            <aside className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-72 lg:flex-col lg:border-r lg:border-slate-200/80">
                <SidebarContent />
            </aside>

            {/* Main content area */}
            <div className="flex min-h-screen flex-col lg:pl-72">
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="inline-flex items-center justify-center rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
                            aria-label="Buka menu navigasi"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <div className="text-sm font-medium text-slate-500 hidden sm:block">
                            Sistem Informasi Administrasi HIMATEKVA
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {isAdmin && (
                            <span className="hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 sm:inline-flex">
                                Mode Admin
                            </span>
                        )}

                        <Dropdown>
                            <Dropdown.Trigger>
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 focus:outline-none"
                                >
                                    <span className="max-w-[140px] truncate">
                                        {user?.name}
                                    </span>
                                    <svg
                                        className="h-4 w-4 text-slate-400"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>
                            </Dropdown.Trigger>

                            <Dropdown.Content>
                                <div className="border-b border-slate-100 px-4 py-2.5">
                                    <p className="truncate text-xs font-semibold text-slate-900">
                                        {user?.name}
                                    </p>
                                    <p className="truncate text-xs text-slate-500">
                                        {user?.email}
                                    </p>
                                </div>
                                <Dropdown.Link href={route('profile.edit')}>
                                    Profil Akun
                                </Dropdown.Link>
                                <Dropdown.Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                >
                                    Keluar
                                </Dropdown.Link>
                            </Dropdown.Content>
                        </Dropdown>
                    </div>
                </header>

                <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-7xl space-y-6">
                        {header && <div>{header}</div>}
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
