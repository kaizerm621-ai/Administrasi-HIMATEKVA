import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useMemo, useState, useEffect, useRef } from 'react';

const STATUS_BADGE_STYLES = {
    Diajukan: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Bernomor: 'bg-sky-50 text-sky-700 border-sky-200/70',
    'Perlu Revisi': 'bg-rose-50 text-rose-700 border-rose-200/70',
    Draf: 'bg-slate-100 text-slate-600 border-slate-200/70',
};

const CATEGORY_BADGE_STYLES = {
    A: 'bg-blue-50 text-blue-700 border-blue-200/70',
    B: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    C: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    D: 'bg-amber-50 text-amber-700 border-amber-200/70',
    E: 'bg-violet-50 text-violet-700 border-violet-200/70',
};

const QUEUE_TABS = [
    { key: 'semua', label: 'Semua' },
    { key: 'himpunan', label: 'Himpunan' },
    { key: 'kepanitiaan', label: 'Kepanitiaan' },
    { key: 'revisi', label: 'Perlu Revisi' },
];

export default function Dashboard({
    kpis = {},
    structureStats = {},
    targetYear = new Date().getFullYear(),
    letterSequences = [],
    letterQueue = [],
    recentLogs = [],
}) {
    const { activePeriod, auth } = usePage().props;
    const authUser = auth?.user ?? null;
    const assignment = auth?.assignment ?? null;
    const role = assignment?.peran ?? null;
    const isAdmin = Boolean(
        auth?.is_admin ||
            (authUser?.status !== 'nonaktif' &&
                assignment &&
                (assignment.admin === true ||
                    ['sekretaris_umum', 'sekum', 'admin'].includes(role))),
    );
    const isKetua = !isAdmin && role === 'ketua';
    const isPanitia = !isAdmin && role === 'sekretaris_panitia';
    const canViewReports = isAdmin || isKetua;
    const [activeTab, setActiveTab] = useState('semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);
    const searchInputRef = useRef(null);
    const notifRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (searchInputRef.current) {
                    searchInputRef.current.focus();
                }
            } else if (e.key === 'Escape') {
                setShowNotifications(false);
            }
        };
        const handleClickOutside = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotifications(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const attentionItems = useMemo(
        () => letterQueue.filter((item) => item.is_overdue || item.status === 'Perlu Revisi'),
        [letterQueue],
    );

    const filteredQueue = useMemo(() => {
        return letterQueue.filter((item) => {
            if (activeTab === 'himpunan' && item.lingkup !== 'Himpunan') return false;
            if (activeTab === 'kepanitiaan' && item.lingkup !== 'Panitia') return false;
            if (activeTab === 'revisi' && item.status !== 'Perlu Revisi') return false;

            if (searchQuery.trim() !== '') {
                const q = searchQuery.toLowerCase();
                return (
                    item.perihal.toLowerCase().includes(q) ||
                    item.nomor.toLowerCase().includes(q)
                );
            }

            return true;
        });
    }, [letterQueue, activeTab, searchQuery]);

    const periodText = activePeriod?.nama ?? '2026/2027';

    // Compute waiting age from submitted timestamp when available, fall back to updated_at
    const computeWaitingAge = (item) => {
        const hours = (item.submitted_at ? item.submitted_at : item.updated_at) ?
            (item.submitted_at ? item.submitted_at : item.updated_at).diffInHours(now()) :
            0;
        const days = Math.floor(hours / 24);

        if (days >= 1) {
            const overdue = hours > 48 && in_array_status(item.status, ['Diajukan', 'Bernomor']);
            return days + ' hari' + (overdue ? ' (Lewat batas)' : '');
        } else if (hours >= 1) {
            return hours + ' jam';
        } else {
            return 'Baru saja';
        }
    };

    // Helper to check if status is one of the overdue statuses
    const in_array_status = (value, array) => array.includes(value);

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard - HIMATEKVA" />

            {/* Top Header Row - simplified without CTA button */}
            <div className="app-page-header">
                <div>
                    <h1 className="app-page-title">
                        Dashboard
                    </h1>
                    <p className="app-page-subtitle">
                        Ringkasan administrasi persuratan &bull; {periodText}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Search Bar */}
                    <div className="relative w-full sm:w-64 sm:flex-none">
                        <svg
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z" />
                        </svg>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari nomor surat, perihal..."
                            className="app-input-compact pl-9 pr-12"
                            aria-label="Cari nomor surat atau perihal"
                            aria-describedby="search-shortcut"
                        />
                        <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs font-semibold text-slate-400" id="search-shortcut">
                            ⌘K
                        </kbd>
                    </div>

                    {/* Notification Bell */}
                    <button
                        type="button"
                        aria-label="Notifikasi"
                        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
                        onClick={() => setShowNotifications(true)}
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-500" />
                    </button>
                </div>
            </div>

            {/* Ringkasan angka sistem — kartu metrik terpisah */}
            <div className="app-ledger lg:grid-cols-5">
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Surat Diajukan</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">{kpis.surat_diajukan ?? 0}</p>
                        <p className="app-ledger-note">Antrean Sekretaris Umum</p>
                    </div>
                </div>

                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Surat Bernomor</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">{kpis.surat_bernomor ?? 0}</p>
                        <p className="app-ledger-note">Menunggu TTD &amp; berkas final</p>
                    </div>
                </div>

                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Perlu Revisi</p>
                    <div className="mt-3">
                        <p className="app-ledger-value text-rose-600">{kpis.perlu_revisi ?? 0}</p>
                        <p className="app-ledger-note">{(kpis.perlu_revisi ?? 0) === 0 ? 'Tidak ada revisi' : (kpis.dari_waktu || 'Perlu ditindaklanjuti')}</p>
                    </div>
                </div>

                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Diarsipkan Bulan Ini</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">{kpis.diarsipkan_bulan_ini ?? 0}</p>
                        <p className="app-ledger-note">{kpis.trend_label ?? 'Belum ada arsip bulan ini'}</p>
                    </div>
                </div>

                <Link
                    href={route('struktur-organisasi.index')}
                    className="app-ledger-cell group"
                >
                    <p className="app-ledger-label">Total Pengurus &amp; MPK</p>
                    <div className="mt-3">
                        <p className="app-ledger-value text-blue-600">{structureStats.total ?? 0}</p>
                        <p className="app-ledger-note transition-colors group-hover:text-blue-600">
                            {structureStats.pengurus ?? 0} Pengurus &middot; {structureStats.mpk ?? 0} MPK &middot; Lihat struktur &rarr;
                        </p>
                    </div>
                </Link>
            </div>

            {/* Row 2: Strip Nomor Terakhir Terbit */}
            <div className="flex flex-col gap-3 app-card px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold text-slate-700">
                        Nomor Terakhir Terbit ({targetYear})
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                        {letterSequences.map((seq) => (
                            <div
                                key={seq.kode}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs"
                            >
                                <span
                                    className={`font-bold ${
                                        seq.kode === 'A'
                                            ? 'text-blue-600'
                                            : 'text-slate-800'
                                    }`}
                                >
                                    {seq.formatted_last}
                                </span>
                                <span className="text-slate-600">
                                    {seq.short_name}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <Link
                    href={route('laporan.index', { kode: null, tahun: targetYear })}
                    className="shrink-0 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                >
                    Lihat Buku Agenda &rarr;
                </Link>
            </div>

            {/* Row 3: Antrean Surat (65%) & Aksi Cepat (35%) - FIXED: Aksi Cepat above queue on mobile via CSS order */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Right: Aksi Cepat - shown first on mobile via order-first */}
                <div className="order-first lg:order-2 min-w-0 app-card p-4 sm:p-6 lg:col-span-4">
                    <h2 className="text-sm font-bold text-slate-900">
                        Aksi Cepat
                    </h2>

                    <div className="mt-4 space-y-3">
                        {!isKetua && (
                            <Link
                                href={route('persuratan.index', { aksi: 'buat-permintaan' })}
                                className="group flex items-center justify-between rounded-xl border border-slate-200/90 p-3.5 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 hover:bg-blue-50/40 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-105">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">
                                            Buat Permintaan Surat
                                        </div>
                                        <div className="text-xs text-slate-600">
                                            Ajukan draf surat baru (A–E)
                                        </div>
                                    </div>
                                </div>
                                <span className="text-slate-400 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1 group-hover:text-blue-600">
                                    &rsaquo;
                                </span>
                            </Link>
                        )}

                        {isAdmin && (
                            <Link
                                href={route('arsip.index')}
                                className="group flex items-center justify-between rounded-xl border border-slate-200/90 p-3.5 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 hover:bg-amber-50/40 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-105">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">
                                            Catat Surat Masuk
                                        </div>
                                        <div className="text-xs text-slate-600">
                                            Input arsip tanpa disposisi
                                        </div>
                                    </div>
                                </div>
                                <span className="text-slate-400 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1 group-hover:text-amber-600">
                                    &rsaquo;
                                </span>
                            </Link>
                        )}

                        {(isAdmin || isPanitia) && (
                            <Link
                                href={route('persuratan.index', { status: 'Bernomor' })}
                                className="group flex items-center justify-between rounded-xl border border-slate-200/90 p-3.5 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 hover:bg-emerald-50/40 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-105">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">
                                            Unggah Berkas Final
                                        </div>
                                        <div className="text-xs text-slate-600">
                                            PDF hasil TTD &amp; stempel
                                        </div>
                                    </div>
                                </div>
                                <span className="text-slate-400 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1 group-hover:text-emerald-600">
                                    &rsaquo;
                                </span>
                            </Link>
                        )}

                        {canViewReports && (
                            <Link
                                href={route('laporan.index', { kode: null, tahun: targetYear })}
                                className="group flex items-center justify-between rounded-xl border border-slate-200/90 p-3.5 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 hover:bg-slate-50 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-105">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">
                                            Ekspor Laporan Agenda
                                        </div>
                                        <div className="text-xs text-slate-600">
                                            Unduh format CSV / XLSX
                                        </div>
                                    </div>
                                </div>
                                <span className="text-slate-400 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1 group-hover:text-slate-700">
                                    &rsaquo;
                                </span>
                            </Link>
                        )}

                        {isKetua && (
                            <Link
                                href={route('arsip.index')}
                                className="group flex items-center justify-between rounded-xl border border-slate-200/90 p-3.5 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 hover:bg-blue-50/40 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-105">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">
                                            Buka Arsip Digital
                                        </div>
                                        <div className="text-xs text-slate-600">
                                            Tinjau &amp; unduh arsip organisasi
                                        </div>
                                    </div>
                                </div>
                                <span className="text-slate-400 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1 group-hover:text-blue-600">
                                    &rsaquo;
                                </span>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Left: Antrean Surat */}
                <div className="order-last lg:order-1 min-w-0 app-card p-4 sm:p-6 lg:col-span-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-sm font-bold text-slate-900">
                            Antrean Surat &amp; Lama Menunggu
                        </h2>
                    </div>

                    {/* Filter Tabs */}
                    <div className="app-tab-bar mt-4 w-fit max-w-full">
                        {QUEUE_TABS.map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key)}
                                className={`app-tab ${activeTab === tab.key ? 'app-tab-active' : ''}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Table */}
                    <div className="mt-4 hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200/80 text-xs font-extrabold uppercase tracking-[0.09em] text-slate-600">
                                    <th className="py-3 pr-4">Perihal &amp; Nomor Surat</th>
                                    <th className="px-3 py-3">Jalur</th>
                                    <th className="px-3 py-3">Status</th>
                                    <th className="px-3 py-3">Menunggu</th>
                                    <th className="py-3 pl-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredQueue.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="py-10 text-center text-xs text-slate-400"
                                        >
                                            {activeTab !== 'semua' && searchQuery.trim() !== ''
                                                ? `Tidak ada surat yang cocok dengan "${searchQuery}" di tab <span className="font-medium">${activeTab}</span>.`
                                                : `Belum ada surat dalam antrean saat ini.`}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredQueue.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition hover:bg-slate-50/70"
                                        >
                                            <td className="py-3.5 pr-4">
                                                <div className="font-semibold text-slate-900">
                                                    {item.perihal}
                                                </div>
                                                <div className="mt-0.5 text-xs font-medium text-blue-600">
                                                    {item.nomor}
                                                </div>
                                            </td>
                                            <td className="px-3 py-3.5 text-slate-600">
                                                {item.lingkup}
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                        STATUS_BADGE_STYLES[item.status] ??
                                                        'bg-slate-100 text-slate-600 border-slate-200'
                                                    }`}
                                                >
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <span
                                                    className={
                                                        item.is_overdue
                                                            ? 'font-semibold text-rose-600'
                                                            : 'text-slate-600'
                                                    }
                                                >
                                                    {item.waiting_label}
                                                </span>
                                            </td>
                                            <td className="py-3.5 pl-3 text-right">
                                                <Link
                                                    href={route('persuratan.index', { letter: item.id })}
                                                    className={`font-semibold ${
                                                        isKetua || item.status === 'Perlu Revisi'
                                                            ? 'text-slate-600 hover:text-slate-900'
                                                            : 'text-blue-600 hover:text-blue-700'
                                                    }`}
                                                >
                                                    {isKetua || item.status === 'Perlu Revisi' ? 'Lihat' : 'Periksa'}
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="mt-4 space-y-3 md:hidden">
                        {filteredQueue.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-400">
                                {activeTab !== 'semua' && searchQuery.trim() !== ''
                                    ? `Tidak ada surat yang cocok dengan "${searchQuery}" di tab <span className="font-medium">${activeTab}</span>.`
                                    : `Belum ada surat dalam antrean saat ini.`}
                            </div>
                        ) : (
                            filteredQueue.map((item) => (
                                <div
                                    key={item.id}
                                    className="border-b border-slate-100 bg-white p-3.5 transition-colors last:border-b-0 hover:bg-slate-50/70"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="text-xs font-semibold text-slate-900">
                                                {item.perihal}
                                            </div>
                                            <div className="mt-0.5 text-xs font-medium text-blue-600">
                                                {item.nomor}
                                            </div>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                STATUS_BADGE_STYLES[item.status] ??
                                                'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}
                                        >
                                            {item.status}
                                        </span>
                                    </div>
                                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                                        <span>
                                            {item.lingkup} &bull;{' '}
                                            <span
                                                className={
                                                    item.is_overdue
                                                        ? 'font-semibold text-rose-600'
                                                        : ''
                                                }
                                            >
                                                {item.waiting_label}
                                            </span>
                                        </span>
                                        <Link
                                            href={route('persuratan.index', { letter: item.id })}
                                            className={`font-semibold ${
                                                isKetua || item.status === 'Perlu Revisi'
                                                    ? 'text-slate-600 hover:text-slate-900'
                                                    : 'text-blue-600 hover:text-blue-700'
                                            }`}
                                        >
                                            {isKetua || item.status === 'Perlu Revisi' ? 'Lihat' : 'Periksa'}
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Row 4: Nomor Surat Terakhir List & Log Aktivitas Terbaru */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left: Nomor Surat Terakhir (2026) */}
                <div className="min-w-0 app-card p-4 sm:p-6 lg:col-span-8">
                    <h2 className="text-sm font-bold text-slate-900">
                        Nomor Surat Terakhir ({targetYear})
                    </h2>

                    <div className="mt-4 divide-y divide-slate-100">
                        {letterSequences.map((seq) => (
                            <div
                                key={seq.kode}
                                className="flex flex-col items-start gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                                            CATEGORY_BADGE_STYLES[seq.kode] ??
                                            'bg-slate-100 text-slate-700'
                                        }`}
                                    >
                                        {seq.kode}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-700">
                                        {seq.list_name}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold tabular-nums text-slate-900">
                                            {seq.formatted_last}
                                        </span>
                                        {seq.cancelled_count > 0 && (
                                            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-600">
                                                {seq.cancelled_count} batal
                                            </span>
                                        )}
                                    </div>
                                    <Link
                                        href={route('persuratan.folder', seq.kode)}
                                        className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                                    >
                                        Lihat
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                        <svg className="h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>
                            Revisi mempertahankan nomor. Nomor surat batal tidak dipakai ulang.
                        </span>
                    </div>
                </div>

                {/* Right: Log Aktivitas Terbaru */}
                <div className="min-w-0 app-card p-4 sm:p-6 lg:col-span-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-bold text-slate-900">
                                Log Aktivitas Terbaru
                            </h2>
                        </div>
                        {/* Audit log link removed until dedicated destination exists (F8 fix) */}
                        {/* <Link ...>Lihat Log Audit &rarr;</Link> */}

                        <div className="mt-5 space-y-4">
                            {recentLogs.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-400">
                                    <p className="font-medium text-slate-600 mb-2">
                                        Periode ini belum memiliki aktivitas tercatat.
                                    </p>
                                    <p className="text-slate-600 text-xs">
                                        Mulai dengan <span className="font-semibold">Buat Permintaan Pertama</span> atau <span className="font-semibold">Catat Surat Masuk</span> untuk menambah catatan ke sistem.
                                    </p>
                                </div>
                            ) : (
                                recentLogs.map((log, index) => {
                                    const dotColors = [
                                        'bg-blue-600',
                                        'bg-emerald-500',
                                        'bg-slate-400',
                                        'bg-rose-500',
                                        'bg-amber-500',
                                    ];
                                    return (
                                        <div
                                            key={log.id}
                                            className="flex flex-col gap-1 text-xs sm:flex-row sm:items-start sm:justify-between sm:gap-3"
                                        >
                                            <div className="flex min-w-0 items-start gap-2.5">
                                                <span
                                                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                                        dotColors[index % dotColors.length]
                                                    }`}
                                                />
                                                <p className="leading-relaxed text-slate-600">
                                                    <span className="font-semibold text-slate-900">
                                                        {log.user_name}
                                                    </span>{' '}
                                                    {log.aksi} ({log.objek})
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-xs text-slate-400">
                                                {log.relative_time}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}