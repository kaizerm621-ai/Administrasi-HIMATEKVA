import CommandPaletteModal from '@/Components/Modals/CommandPaletteModal';
import HimatekvaLogo from '@/Components/HimatekvaLogo';
import InstallPwaBanner from '@/Components/InstallPwaBanner';
import ToastHost from '@/Components/Toast';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const ROLE_LABELS = {
    ketua: 'Ketua',
    sekretaris_umum: 'Sekretaris Umum',
    sekum: 'Sekretaris Umum',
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
        case 'kalender':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            );
        case 'organisasi':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            );
        case 'template':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                </svg>
            );
        case 'log':
            return (
                <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            );
        default:
            return null;
    }
}

export default function AuthenticatedLayout({ header, children }) {
    const { url, props } = usePage();
    const { auth, activePeriod, pendingSuratCount = 0 } = props;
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
                    ['sekretaris_umum', 'sekum', 'admin'].includes(assignment.peran))),
    );
    const canViewReports = isAdmin || assignment?.peran === 'ketua';

    const roleLabel = assignment?.peran
        ? ROLE_LABELS[assignment.peran] ?? assignment.peran
        : 'Tanpa Penugasan';

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setCommandPaletteOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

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
            badge: pendingSuratCount,
        },
        {
            name: 'Arsip Digital',
            href: route('arsip.index'),
            active: route().current('arsip.*'),
            icon: 'arsip',
        },
        {
            name: 'Aktivitas',
            href: route('aktivitas.index'),
            active: route().current('aktivitas.*'),
            icon: 'kalender',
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
    ];

    const settingsMenu = isAdmin
        ? [
              {
                  name: 'Organisasi',
                  href: route('organisasi.index'),
                  active: route().current('organisasi.*'),
                  icon: 'organisasi',
              },
              {
                  name: 'Template Surat',
                  href: route('template-surat.index'),
                  active: route().current('template-surat.*'),
                  icon: 'template',
              },
              {
                  name: 'Log Aktivitas',
                  href: route('log-aktivitas.index'),
                  active: route().current('log-aktivitas.*'),
                  icon: 'log',
              },
          ]
        : [];

    const renderNavLink = (item) => (
        <Link
            key={item.name}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`group relative flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm leading-6 antialiased transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                item.active
                    ? 'bg-blue-50/90 font-semibold text-[#1D4ED8] ring-1 ring-inset ring-blue-200/80'
                    : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
        >
            <span className="flex w-5 shrink-0 items-center justify-center">
                <NavIcon
                    name={item.icon}
                    className={`h-[18px] w-[18px] transition-colors duration-150 ${
                        item.active
                            ? 'text-[#2563EB]'
                            : 'text-slate-500 group-hover:text-slate-800'
                    }`}
                />
            </span>
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            {item.badge > 0 && (
                <span
                    className={`ml-auto inline-flex min-w-[20px] items-center justify-center gap-1 rounded-full px-2 py-0.5 font-sans text-[11px] font-semibold tabular-nums ${
                        item.active
                            ? 'bg-blue-600 text-white'
                            : 'bg-amber-100/90 text-amber-800'
                    }`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full motion-safe:animate-pulse ${
                            item.active ? 'bg-amber-300' : 'bg-amber-500'
                        }`}
                        aria-hidden="true"
                    />
                    {item.badge}
                </span>
            )}
        </Link>
    );

    const SidebarContent = () => (
        <div className="relative flex h-full flex-col overflow-hidden bg-[#F8FAFC] text-slate-900">
            {/* Subtle Document & Archive Stack Watermark */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-0 select-none overflow-hidden opacity-[0.04]"
            >
                <svg
                    viewBox="0 0 240 180"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-auto w-full text-slate-900"
                >
                    {/* Back document sheet */}
                    <rect
                        x="38"
                        y="26"
                        width="116"
                        height="144"
                        rx="12"
                        transform="rotate(-8 38 26)"
                        stroke="currentColor"
                        strokeWidth="4"
                    />
                    {/* Middle document sheet */}
                    <rect
                        x="72"
                        y="36"
                        width="120"
                        height="148"
                        rx="12"
                        transform="rotate(5 72 36)"
                        fill="#F8FAFC"
                        stroke="currentColor"
                        strokeWidth="4"
                    />
                    {/* Front archive folder & document lines */}
                    <rect
                        x="56"
                        y="64"
                        width="132"
                        height="122"
                        rx="14"
                        fill="#F8FAFC"
                        stroke="currentColor"
                        strokeWidth="4.5"
                    />
                    <path
                        d="M56 90H188"
                        stroke="currentColor"
                        strokeWidth="4"
                    />
                    <rect x="82" y="108" width="80" height="8" rx="4" fill="currentColor" />
                    <rect x="82" y="126" width="58" height="8" rx="4" fill="currentColor" />
                    <rect x="82" y="144" width="68" height="8" rx="4" fill="currentColor" />
                </svg>
            </div>

            {/* Brand */}
            <div className="relative z-10 px-5 pb-5 pt-6">
                <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center">
                        <HimatekvaLogo className="h-full w-full" />
                    </span>
                    <div className="min-w-0">
                        <div className="truncate text-base font-extrabold tracking-[-0.02em] text-slate-900">
                            HIMATEKVA
                        </div>
                        <div className="mt-0.5 truncate text-xs font-medium text-slate-600">
                            FKIP UNSULBAR
                        </div>
                        {periodLabel && (
                            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                                <span className="relative flex h-2 w-2" aria-hidden="true">
                                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                                </span>
                                Periode {periodLabel}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav aria-label="Navigasi utama" className="relative z-10 flex-1 space-y-5 overflow-y-auto px-3 py-2 font-sans leading-6 antialiased">
                {/* Command Palette Quick Trigger */}
                <div className="px-1">
                    <button
                        type="button"
                        onClick={() => {
                            setSidebarOpen(false);
                            setCommandPaletteOpen(true);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors duration-150 hover:border-blue-300 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                    >
                        <span className="flex items-center gap-2 truncate">
                            <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z" />
                            </svg>
                            <span className="truncate">Cari cepat...</span>
                        </span>
                        <kbd className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-500">
                            Ctrl K
                        </kbd>
                    </button>
                </div>

                <div>
                    <div className="px-3 pb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Menu Utama
                    </div>
                    <div className="space-y-1">
                        {mainMenu.map(renderNavLink)}
                    </div>
                </div>

                <div className="mt-5 border-t border-slate-200/70 pt-5">
                    <div className="px-3 pb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Administrasi
                    </div>
                    <div className="space-y-1">
                        {adminMenu.map(renderNavLink)}
                    </div>
                </div>

                {settingsMenu.length > 0 && (
                    <div className="mt-5 border-t border-slate-200/70 pt-5">
                        <div className="px-3 pb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                            Pengaturan
                        </div>
                        <div className="space-y-1">
                            {settingsMenu.map(renderNavLink)}
                        </div>
                    </div>
                )}
            </nav>

            {/* Footer User Profile + Logout */}
            <div className="relative z-10 border-t border-slate-200/70 p-3">
                <div className="flex items-start gap-2">
                    <Link
                        href={route('profile.edit')}
                        className="flex min-w-0 flex-1 items-start gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-slate-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                    >
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-extrabold text-slate-700">
                            {getInitials(user?.name)}
                        </div>
                        <div className="min-w-0">
                            <p className="line-clamp-2 text-xs font-bold leading-5 text-slate-900" title={user?.name}>
                                {user?.name}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-600">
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
                        className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 lg:h-9 lg:w-9"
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
                    <aside
                        id="mobile-sidebar"
                        aria-label="Sidebar aplikasi"
                        className="relative flex w-60 max-w-xs flex-1 flex-col border-r border-slate-200 bg-[#F8FAFC] shadow-2xl"
                    >
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Desktop full-height sidebar */}
            <aside id="tour-sidebar" aria-label="Sidebar aplikasi" className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-slate-200/90">
                <SidebarContent />
            </aside>

            {/* Main content area */}
            <div className="flex min-h-screen flex-col lg:pl-60">
                {/* Mobile header bar */}
                <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 text-slate-900 backdrop-blur-md lg:hidden">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                        aria-label="Buka menu navigasi"
                        aria-expanded={sidebarOpen}
                        aria-controls="mobile-sidebar"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <span className="text-[13px] font-extrabold tracking-[-0.02em] text-slate-900">
                        Administrasi HIMATEKVA
                    </span>
                    <button
                        type="button"
                        onClick={() => setCommandPaletteOpen(true)}
                        aria-label="Buka pencarian cepat (Ctrl+K)"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z" />
                        </svg>
                    </button>
                </div>

                <main className="min-w-0 flex-1 p-6 lg:p-8">
                    <motion.div
                        key={url.split('?')[0]}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="mx-auto min-w-0 max-w-7xl space-y-6"
                    >
                        {header && <div>{header}</div>}
                        {children}
                    </motion.div>
                </main>
            </div>

            {/* Global toast notifications (flash server + peristiwa klien) */}
            <ToastHost />
            <InstallPwaBanner />
            <CommandPaletteModal
                open={commandPaletteOpen}
                onClose={() => setCommandPaletteOpen(false)}
                isAdmin={isAdmin}
                canViewReports={canViewReports}
            />
        </div>
    );
}
