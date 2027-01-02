import AnimatedCounter from '@/Components/AnimatedCounter';
import OnboardingModal from '@/Components/Modals/OnboardingModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useMemo, useState, useEffect, useRef } from 'react';

const ONBOARDING_STORAGE_KEY = 'himatekva_onboarding_done';

function getWitaGreeting() {
    try {
        const hourStr = new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            hour12: false,
            timeZone: 'Asia/Makassar',
        }).format(new Date());
        const hour = Number(hourStr);
        if (hour >= 5 && hour < 11) return 'Selamat pagi';
        if (hour >= 11 && hour < 15) return 'Selamat siang';
        if (hour >= 15 && hour < 18) return 'Selamat sore';
        return 'Selamat malam';
    } catch {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 11) return 'Selamat pagi';
        if (hour >= 11 && hour < 15) return 'Selamat siang';
        if (hour >= 15 && hour < 18) return 'Selamat sore';
        return 'Selamat malam';
    }
}

const LEDGER_VARIANTS = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.04,
        },
    },
};

const LEDGER_ITEM_VARIANTS = {
    hidden: { opacity: 0, y: 8 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
    },
};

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
    upcomingEvents = [],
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
    const [showOnboarding, setShowOnboarding] = useState(false);
    const searchInputRef = useRef(null);
    const notifRef = useRef(null);

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const params = new URLSearchParams(window.location.search);
        const forceOnboarding = params.get('onboarding') === '1';
        const isDone = localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';

        if (forceOnboarding || !isDone) {
            setShowOnboarding(true);
        }
        return undefined;
    }, []);

    const handleCloseOnboarding = () => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
        }
        setShowOnboarding(false);
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (
                e.key === '/' &&
                !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
            ) {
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

            <OnboardingModal open={showOnboarding} onClose={handleCloseOnboarding} />

            {/* Top Header Row - contextual greeting & daily summary */}
            <div className="app-page-header">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="app-page-title">
                            {getWitaGreeting()}, {auth?.user?.name?.split(' ')[0] ?? 'Pengurus'}
                        </h1>
                        {auth?.assignment?.peran && (
                            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] ring-1 ring-inset ring-blue-200/80">
                                {auth.assignment.peran.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                            </span>
                        )}
                    </div>
                    <p className="app-page-subtitle">
                        {(kpis.surat_diajukan ?? 0) > 0 || (kpis.perlu_revisi ?? 0) > 0 || (kpis.surat_bernomor ?? 0) > 0
                            ? `${kpis.surat_bernomor ?? 0} surat bernomor menunggu validasi akhir, ${kpis.surat_diajukan ?? 0} antrean diajukan, ${kpis.perlu_revisi ?? 0} perlu revisi • ${periodText}`
                            : `Semua administrasi hari ini sudah rapi & tervalidasi • ${periodText}`}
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
                            ref={searchInputRef}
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

                    {/* Tombol Ulangi Panduan */}
                    <button
                        type="button"
                        onClick={() => setShowOnboarding(true)}
                        title="Buka panduan singkat Dashboard"
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50/40 hover:text-[#2563EB] active:scale-[0.98]"
                    >
                        <svg className="h-4 w-4 text-[#3B82F6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Panduan</span>
                    </button>

                    {/* Notification Bell */}
                    <div ref={notifRef} className="relative">
                        <button
                            type="button"
                            aria-label="Notifikasi"
                            aria-expanded={showNotifications}
                            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-sm transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
                            onClick={() => setShowNotifications((prev) => !prev)}
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            {(kpis.surat_diajukan ?? 0) > 0 && (
                                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
                            )}
                        </button>

                        {showNotifications && (
                            <div className="absolute right-0 z-30 mt-2 w-80 rounded-xl border border-slate-200/90 bg-white p-4 shadow-lg">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                    <span className="text-xs font-bold text-slate-900">
                                        Ringkasan Antrean
                                    </span>
                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB] tabular-nums">
                                        {kpis.surat_diajukan ?? 0} Diajukan
                                    </span>
                                </div>
                                <div className="mt-3 space-y-2 text-xs text-slate-600">
                                    <p>
                                        Terdapat <strong className="font-semibold text-slate-900">{kpis.surat_diajukan ?? 0}</strong> surat menunggu pemeriksaan dan <strong className="font-semibold text-slate-900">{kpis.surat_bernomor ?? 0}</strong> surat menunggu berkas final.
                                    </p>
                                    <Link
                                        href={route('persuratan.index')}
                                        onClick={() => setShowNotifications(false)}
                                        className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                                    >
                                        <span>Buka Persuratan</span>
                                        <span>&rarr;</span>
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Ringkasan angka sistem — kartu metrik terpisah */}
            <motion.div
                id="tour-kpi-ledger"
                initial="hidden"
                animate="visible"
                variants={LEDGER_VARIANTS}
                className="app-ledger lg:grid-cols-5"
            >
                <motion.div
                    variants={LEDGER_ITEM_VARIANTS}
                    className="app-ledger-cell"
                >
                    <p className="app-ledger-label">Surat Diajukan</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">
                            <AnimatedCounter value={kpis.surat_diajukan ?? 0} />
                        </p>
                        <p className="app-ledger-note">Antrean Sekretaris Umum</p>
                    </div>
                </motion.div>

                <motion.div
                    variants={LEDGER_ITEM_VARIANTS}
                    className="app-ledger-cell"
                >
                    <p className="app-ledger-label">Surat Bernomor</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">
                            <AnimatedCounter value={kpis.surat_bernomor ?? 0} />
                        </p>
                        <p className="app-ledger-note">Menunggu TTD &amp; berkas final</p>
                    </div>
                </motion.div>

                <motion.div
                    variants={LEDGER_ITEM_VARIANTS}
                    className="app-ledger-cell"
                >
                    <p className="app-ledger-label">Perlu Revisi</p>
                    <div className="mt-3">
                        <p className="app-ledger-value text-rose-600">
                            <AnimatedCounter value={kpis.perlu_revisi ?? 0} />
                        </p>
                        <p className="app-ledger-note">{(kpis.perlu_revisi ?? 0) === 0 ? 'Tidak ada revisi' : (kpis.dari_waktu || 'Perlu ditindaklanjuti')}</p>
                    </div>
                </motion.div>

                <motion.div
                    variants={LEDGER_ITEM_VARIANTS}
                    className="app-ledger-cell"
                >
                    <p className="app-ledger-label">Diarsipkan Bulan Ini</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">
                            <AnimatedCounter value={kpis.diarsipkan_bulan_ini ?? 0} />
                        </p>
                        <p className="app-ledger-note">{kpis.trend_label ?? 'Belum ada arsip bulan ini'}</p>
                    </div>
                </motion.div>

                <motion.div variants={LEDGER_ITEM_VARIANTS} className="min-w-0">
                    <Link
                        href={route('struktur-organisasi.index')}
                        className="group app-ledger-cell app-card-interactive h-full cursor-pointer hover:border-blue-300 hover:bg-blue-50/30"
                    >
                        <p className="app-ledger-label">Total Pengurus &amp; MPK</p>
                        <div className="mt-3">
                            <p className="app-ledger-value text-blue-600">
                                <AnimatedCounter value={structureStats.total ?? 0} />
                            </p>
                            <p className="app-ledger-note transition-colors duration-150 group-hover:text-blue-600">
                                {structureStats.pengurus ?? 0} Pengurus &middot; {structureStats.mpk ?? 0} MPK &middot; Lihat struktur &rarr;
                            </p>
                        </div>
                    </Link>
                </motion.div>
            </motion.div>

            {/* Tracker Penomoran Agenda A-E (Single Consolidated Block) */}
            <div id="tour-number-tracker" className="app-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-bold text-slate-900">
                            Nomor Urut Terakhir per Kategori ({targetYear})
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Revisi mempertahankan nomor; nomor surat batal tidak dipakai ulang.
                        </p>
                    </div>
                    <Link
                        href={route('laporan.index', { kode: null, tahun: targetYear })}
                        className="shrink-0 text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
                    >
                        Lihat Buku Agenda &rarr;
                    </Link>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {letterSequences.map((seq) => (
                        <Link
                            key={seq.kode}
                            href={route('persuratan.folder', seq.kode)}
                            className="group app-card-interactive flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 hover:border-blue-300 hover:bg-blue-50/30"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span
                                    className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border text-xs font-bold ${
                                        CATEGORY_BADGE_STYLES[seq.kode] ??
                                        'bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                >
                                    {seq.kode}
                                </span>
                                {seq.cancelled_count > 0 ? (
                                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600 tabular-nums">
                                        {seq.cancelled_count} batal
                                    </span>
                                ) : (
                                    <span className="text-[11px] font-medium text-slate-400 transition-colors group-hover:text-[#2563EB]">
                                        Lihat &rarr;
                                    </span>
                                )}
                            </div>

                            <div className="mt-3">
                                <div className="font-mono text-base font-bold tabular-nums text-slate-900">
                                    {seq.formatted_last}
                                </div>
                                <div className="mt-0.5 truncate text-xs font-medium text-slate-600">
                                    {seq.list_name}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Agenda Terdekat (14 Hari ke Depan) */}
            <div className="app-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-bold text-slate-900">
                            Agenda Terdekat (14 Hari ke Depan)
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Jadwal undangan &amp; agenda dari Surat Masuk periode aktif.
                        </p>
                    </div>
                    <Link
                        href={route('aktivitas.index')}
                        className="shrink-0 text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
                    >
                        Buka Aktivitas &rarr;
                    </Link>
                </div>

                {upcomingEvents.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-slate-200/70 bg-slate-50/60 px-4 py-3 text-xs text-slate-500">
                        Belum ada agenda kegiatan terjadwal dalam 14 hari ke depan.
                    </p>
                ) : (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {upcomingEvents.map((ev) => (
                            <Link
                                key={ev.id}
                                href={route('aktivitas.index')}
                                className="app-card-interactive flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 hover:border-blue-300 hover:bg-blue-50/30"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                            ev.source === 'surat_masuk'
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-blue-100 text-blue-700'
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                ev.source === 'surat_masuk'
                                                    ? 'bg-amber-500'
                                                    : 'bg-[#3B82F6]'
                                            }`}
                                        />
                                        {ev.source === 'surat_masuk' ? 'Surat Masuk' : 'Surat Keluar'}
                                    </span>
                                    <span className="font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                                        {ev.event_date}
                                    </span>
                                </div>
                                <div className="mt-2.5">
                                    <p className="line-clamp-2 text-xs font-bold text-slate-900">
                                        {ev.perihal}
                                    </p>
                                    <p className="mt-1 truncate text-[11px] text-slate-500">
                                        {ev.event_time ? `${ev.event_time} WITA` : 'Seharian'}
                                        {ev.event_location ? ` · ${ev.event_location}` : ''}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Row 3: Antrean Surat (65%) & Aksi Cepat (35%) - FIXED: Aksi Cepat above queue on mobile via CSS order */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Right: Aksi Cepat - shown first on mobile via order-first */}
                <div id="tour-quick-actions" className="order-first lg:order-2 min-w-0 app-card p-4 sm:p-6 lg:col-span-4">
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

                    {/* Filter Tabs with Sliding Indicator */}
                    <div className="app-tab-bar mt-4 w-fit max-w-full">
                        {QUEUE_TABS.map((tab) => {
                            const isTabActive = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`relative app-tab ${isTabActive ? 'text-[#0F2357]' : ''}`}
                                >
                                    {isTabActive && (
                                        <motion.span
                                            layoutId="dashboard-queue-tab"
                                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                            className="absolute inset-0 rounded-lg bg-white shadow-sm ring-1 ring-slate-200/80"
                                        />
                                    )}
                                    <span className="relative z-10">{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Table */}
                    <div className="mt-4 hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
                                            className="py-10 text-center text-xs text-slate-500"
                                        >
                                            {activeTab !== 'semua' && searchQuery.trim() !== '' ? (
                                                <>
                                                    Tidak ada surat yang cocok dengan &ldquo;{searchQuery}&rdquo; di tab{' '}
                                                    <span className="font-semibold text-slate-700">{activeTab}</span>.
                                                </>
                                            ) : (
                                                'Belum ada surat dalam antrean saat ini.'
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredQueue.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors duration-150 hover:bg-slate-50/80"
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
                            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                                {activeTab !== 'semua' && searchQuery.trim() !== '' ? (
                                    <>
                                        Tidak ada surat yang cocok dengan &ldquo;{searchQuery}&rdquo; di tab{' '}
                                        <span className="font-semibold text-slate-700">{activeTab}</span>.
                                    </>
                                ) : (
                                    'Belum ada surat dalam antrean saat ini.'
                                )}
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

            {/* Row 4: Log Aktivitas Terbaru (Full Width Clean Card) */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-bold text-slate-900">
                            Log Aktivitas Terbaru
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            5 aktivitas administrasi terakhir pada periode aktif.
                        </p>
                    </div>
                    {isAdmin && (
                        <Link
                            href={route('log-aktivitas.index')}
                            className="text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
                        >
                            Lihat Semua Log &rarr;
                        </Link>
                    )}
                </div>

                <div className="mt-4 divide-y divide-slate-100">
                    {recentLogs.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                            <p className="mb-1 font-medium text-slate-700">
                                Periode ini belum memiliki aktivitas tercatat.
                            </p>
                            <p>
                                Mulai dengan membuat permintaan surat atau mencatat surat masuk untuk menambah riwayat sistem.
                            </p>
                        </div>
                    ) : (
                        recentLogs.map((log, index) => {
                            const dotColors = [
                                'bg-blue-600',
                                'bg-emerald-500',
                                'bg-amber-500',
                                'bg-slate-400',
                                'bg-rose-500',
                            ];
                            return (
                                <div
                                    key={log.id}
                                    className="flex flex-col gap-1 rounded-lg px-2 py-3 text-xs transition-colors duration-150 hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                                >
                                    <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
                                        <span
                                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full sm:mt-0 ${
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
                                    <span className="shrink-0 pl-4 text-xs font-medium text-slate-500 tabular-nums sm:pl-0">
                                        {log.relative_time}
                                    </span>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}