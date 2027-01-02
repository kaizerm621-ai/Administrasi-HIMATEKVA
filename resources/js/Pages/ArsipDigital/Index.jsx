import CopyButton from '@/Components/CopyButton';
import DeleteConfirmModal from '@/Components/Modals/DeleteConfirmModal';
import StatusBadge from '@/Components/StatusBadge';
import UploadArchiveModal from '@/Components/Modals/UploadArchiveModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';

const DocumentPreviewModal = lazy(() => import('@/Components/Modals/DocumentPreviewModal'));

const TABS = [
    { key: 'semua', label: 'Semua' },
    { key: 'surat_keluar', label: 'Surat Keluar' },
    { key: 'surat_masuk', label: 'Surat Masuk' },
    { key: 'dokumen_organisasi', label: 'Dokumen Organisasi' },
    { key: 'arsip_lama', label: 'Arsip Lama' },
];

const GROUP_LABELS = {
    surat_keluar: 'Surat Keluar',
    surat_masuk: 'Surat Masuk',
    dokumen_organisasi: 'Dokumen Organisasi',
    arsip_lama: 'Arsip Lama',
};

const KLASIFIKASI_STYLES = {
    umum: { label: 'Umum', textClass: 'text-emerald-600' },
    unit: { label: 'Unit', textClass: 'text-blue-600' },
    keuangan: { label: 'Keuangan', textClass: 'text-amber-600' },
    terbatas: { label: 'Terbatas', textClass: 'text-rose-600' },
};

const CATEGORY_SHORT_NAMES = {
    A: 'Internal',
    B: 'Eksternal',
    C: 'Tugas/Mandat',
    D: 'Sertifikat',
    E: 'Keputusan',
};

const CATEGORY_BADGE_STYLES = {
    A: 'bg-blue-50 text-blue-700 border-blue-200/70',
    B: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    C: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    D: 'bg-amber-50 text-amber-700 border-amber-200/70',
    E: 'bg-violet-50 text-violet-700 border-violet-200/70',
};

const FOLDER_CARDS = [
    {
        key: 'A',
        slug: 'A',
        label: 'Internal',
        kode: 'A',
        badgeClass: CATEGORY_BADGE_STYLES.A,
        subtitle: 'Undangan, pemberitahuan & rapat',
    },
    {
        key: 'B',
        slug: 'B',
        label: 'Eksternal',
        kode: 'B',
        badgeClass: CATEGORY_BADGE_STYLES.B,
        subtitle: 'Permohonan, peminjaman & kerja sama',
    },
    {
        key: 'C',
        slug: 'C',
        label: 'Tugas/Mandat',
        kode: 'C',
        badgeClass: CATEGORY_BADGE_STYLES.C,
        subtitle: 'Surat tugas & mandat delegasi',
    },
    {
        key: 'D',
        slug: 'D',
        label: 'Sertifikat',
        kode: 'D',
        badgeClass: CATEGORY_BADGE_STYLES.D,
        subtitle: 'Sertifikat kegiatan organisasi',
    },
    {
        key: 'E',
        slug: 'E',
        label: 'Keputusan',
        kode: 'E',
        badgeClass: CATEGORY_BADGE_STYLES.E,
        subtitle: 'SK kepengurusan & kepanitiaan',
    },
    {
        key: 'surat_masuk',
        slug: 'surat-masuk',
        label: 'Surat Masuk',
        kode: '',
        icon: 'mail',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/70',
        subtitle: 'Arsip surat masuk eksternal',
    },
    {
        key: 'dokumen_organisasi',
        slug: 'dokumen-organisasi',
        label: 'Dokumen Organisasi',
        kode: '',
        icon: 'doc',
        badgeClass: 'bg-teal-50 text-teal-700 border-teal-200/70',
        subtitle: 'Proposal, LPJ, notulensi & lainnya',
    },
    {
        key: 'arsip_lama',
        slug: 'arsip-lama',
        label: 'Arsip Lama',
        kode: '',
        icon: 'archive',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/70',
        subtitle: 'Arsip periode kepengurusan terdahulu',
    },
];

const JENIS_DOKUMEN = ['LPJ', 'Proposal', 'Notulensi', 'Arsip Lama', 'Lainnya'];

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatSize(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Icon({ name, className = 'h-4 w-4' }) {
    const paths = {
        search: 'M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z',
        download: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
        eye: 'M15 12a3 3 0 11-6 0 3 3 0 016 0zm7 0c0 3.5-3.05 6.5-9 6.5S3 15.5 3 12s3.05-6.5 9-6.5 9 3 9 6.5z',
        upload: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
        grid: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z',
        list: 'M4 6h16M4 12h16M4 18h16',
        mail: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
        shield: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
        archive: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4',
        doc: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
        close: 'M6 18L18 6M6 6l12 12',
        lock: 'M12 11c0-1.105.895-2 2-2s2 .895 2 2v2h-4v-2zm-2 2h8a1 1 0 011 1v6a1 1 0 01-1 1H8a1 1 0 01-1-1v-6a1 1 0 011-1h2zm-4 0V9a6 6 0 1112 0v4',
    };

    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={paths[name] ?? paths.doc} />
        </svg>
    );
}

function Badge(props) {
    return <StatusBadge {...props} />;
}

function Field({ label, error, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
            {children}
            {error && <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span>}
        </label>
    );
}

const INPUT_CLASS =
    'app-input-compact';

function ArchiveActions({ item, onPreview, isAdmin, onDelete }) {
    return (
        <div className="inline-flex w-full items-center gap-2 sm:w-auto">
            <button
                type="button"
                onClick={() => onPreview(item)}
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none sm:py-1"
            >
                Lihat PDF
            </button>
            <a
                href={item.download_url}
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 sm:flex-none sm:py-1"
            >
                Unduh
            </a>
            {isAdmin && item.delete_url && (
                <button
                    type="button"
                    onClick={() =>
                        onDelete({
                            delete_url: item.delete_url,
                            label: item.perihal,
                            sublabel: item.berkas || item.nomor,
                        })
                    }
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 sm:flex-none sm:py-1"
                >
                    Hapus
                </button>
            )}
        </div>
    );
}

export default function ArsipDigital({
    items = [],
    pagination = {},
    filters = {},
    kpis = {},
    groupCounts = {},
    folderStats = {},
    activePeriodName = '2026/2027',
    periods = [],
    categories = [],
}) {
    const { auth } = usePage().props;
    const isAdmin = Boolean(
        auth?.is_admin ||
            (auth?.user?.status !== 'nonaktif' &&
                auth?.assignment &&
                (auth.assignment.admin === true ||
                    ['sekretaris_umum', 'sekum', 'admin'].includes(auth.assignment.peran))),
    );
    const [search, setSearch] = useState(filters.q ?? '');
    const [viewMode, setViewMode] = useState('list');
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [previewItem, setPreviewItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [showAllView, setShowAllView] = useState(false);

    const hasActiveFilter = Boolean(
        showAllView ||
            (filters.tab && filters.tab !== 'semua') ||
            filters.kode ||
            filters.q ||
            filters.period_id ||
            filters.klasifikasi,
    );

    const resetToFolderView = () => {
        setShowAllView(false);
        setSearch('');
        router.get(
            route('arsip.index'),
            { tab: 'semua', q: '', period_id: '', kode: '', klasifikasi: '', page: 1 },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    useEffect(() => {
        setSearch(filters.q ?? '');
    }, [filters.q]);

    useEffect(() => {
        if (search === (filters.q ?? '')) return;
        const timer = setTimeout(() => {
            applyFilters({ q: search, page: 1 });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const applyFilters = (changes) => {
        const params = {
            tab: filters.tab ?? 'semua',
            q: filters.q ?? '',
            period_id: filters.period_id ?? '',
            kode: filters.kode ?? '',
            klasifikasi: filters.klasifikasi ?? '',
            ...changes,
        };
        router.get(route('arsip.index'), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const uploadForm = useForm({
        period_id: periods.find((period) => period.status === 'aktif')?.id ?? periods[0]?.id ?? '',
        category_id: '',
        jenis_dokumen: 'LPJ',
        judul: '',
        nomor_asli: '',
        klasifikasi: 'umum',
        berkas: null,
    });

    const submitUpload = (event) => {
        event.preventDefault();
        uploadForm.post(route('arsip.store'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                uploadForm.reset();
                uploadForm.setData({
                    period_id: periods.find((period) => period.status === 'aktif')?.id ?? periods[0]?.id ?? '',
                    category_id: '',
                    jenis_dokumen: 'LPJ',
                    klasifikasi: 'umum',
                });
                setShowUploadModal(false);
            },
        });
    };

    const activePage = pagination.current_page ?? 1;
    const lastPage = pagination.last_page ?? 1;
    const pageItems = (() => {
        if (lastPage <= 5) {
            return Array.from({ length: lastPage }, (_, index) => index + 1);
        }
        const candidates = [...new Set([1, lastPage, activePage - 1, activePage, activePage + 1])]
            .filter((page) => page >= 1 && page <= lastPage)
            .sort((a, b) => a - b);
        const result = [];
        let previous = 0;
        candidates.forEach((page) => {
            if (page - previous > 1) {
                result.push(`gap-${page}`);
            }
            result.push(page);
            previous = page;
        });
        return result;
    })();

    return (
        <AuthenticatedLayout>
            <Head title="Arsip Digital - HIMATEKVA" />

            {/* Header */}
            <div className="app-page-header">
                <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="app-page-title">Arsip Digital</h1>
                        <Badge className="border-emerald-200/80 bg-emerald-50 text-emerald-700">
                            <Icon name="shield" className="mr-1 h-3 w-3" />
                            Penyimpanan Privat (Audit Aktif)
                        </Badge>
                    </div>
                    <p className="app-page-subtitle">
                        Repositori surat keluar, surat masuk, dokumen organisasi, dan arsip periode lama HIMATEKVA
                    </p>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
                    <div className="relative w-full sm:w-72">
                        <Icon
                            name="search"
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari berkas di semua folder..."
                            className="app-input-compact pl-9"
                        />
                    </div>

                    {isAdmin && (
                        <button
                            type="button"
                            onClick={() => setShowUploadModal(true)}
                            className="app-btn-primary w-full sm:w-auto"
                        >
                            + Unggah Dokumen
                        </button>
                    )}
                </div>
            </div>

            {/* Ringkasan angka arsip — kartu metrik terpisah */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="app-ledger-cell">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">Total Arsip Tersedia</p>
                    <div className="mt-3">
                        <p className="font-sans text-2xl font-bold tabular-nums text-slate-900">{kpis.total ?? 0}</p>
                        <p className="mt-1 text-xs text-[#64748B]">Seluruh berkas tercatat di sistem</p>
                    </div>
                </div>
                <div className="app-ledger-cell">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">Arsip Periode Aktif ({activePeriodName})</p>
                    <div className="mt-3">
                        <p className="font-sans text-2xl font-bold tabular-nums text-slate-900">{kpis.periode_aktif ?? 0}</p>
                        <p className="mt-1 text-xs text-[#64748B]">Tersinkronisasi otomatis</p>
                    </div>
                </div>
                <div className="app-ledger-cell">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">Arsip Periode Ditutup / Lama</p>
                    <div className="mt-3">
                        <p className="font-sans text-2xl font-bold tabular-nums text-slate-900">{kpis.periode_tutup_lama ?? 0}</p>
                        <p className="mt-1 text-xs text-[#64748B]">Hanya baca</p>
                    </div>
                </div>
            </div>

            {/* Folder View (Default Main Screen) */}
            {!hasActiveFilter ? (
                <div className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Folder Arsip Digital
                            </h2>
                            <p className="text-xs text-slate-500">
                                Pilih folder kategori untuk membuka berkas arsip, atau gunakan pencarian lintas folder di atas.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowAllView(true)}
                            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:self-auto"
                        >
                            <span>Lihat Semua Berkas</span>
                            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 font-sans text-xs font-bold tabular-nums text-slate-700">
                                {groupCounts.semua ?? 0}
                            </span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {FOLDER_CARDS.map((folder) => {
                            const stat = folderStats[folder.key] ?? {};
                            return (
                                <Link
                                    key={folder.key}
                                    href={route('arsip.folder', folder.slug)}
                                    className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-extrabold ${folder.badgeClass}`}
                                            >
                                                {folder.kode ? (
                                                    folder.kode
                                                ) : (
                                                    <Icon name={folder.icon ?? 'doc'} className="h-4 w-4" />
                                                )}
                                            </span>
                                            <span className="text-xs font-semibold text-blue-600 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5">
                                                &rarr;
                                            </span>
                                        </div>

                                        <h3 className="mt-4 text-sm font-bold text-slate-900 group-hover:text-blue-700">
                                            {folder.kode ? `${folder.kode} · ${folder.label}` : folder.label}
                                        </h3>
                                        <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                                            {folder.subtitle}
                                        </p>
                                    </div>

                                    <div className="mt-4 border-t border-slate-100 pt-3">
                                        <p className="font-sans text-lg font-bold tabular-nums text-slate-900">
                                            {stat.count ?? 0}{' '}
                                            <span className="text-xs font-medium text-slate-500">
                                                berkas
                                            </span>
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            {stat.last_updated
                                                ? `Terakhir: ${formatDate(stat.last_updated)}`
                                                : 'Belum ada berkas'}
                                        </p>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <>
                    {/* Active Folder Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 app-card px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={resetToFolderView}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                            >
                                <span>&larr;</span>
                                <span>Semua Folder</span>
                            </button>

                            {filters.kode ? (
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                                        CATEGORY_BADGE_STYLES[filters.kode] ??
                                        'bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                >
                                    <span>{filters.kode}</span>
                                    <span>&middot;</span>
                                    <span>{CATEGORY_SHORT_NAMES[filters.kode] ?? filters.kode}</span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                                    {GROUP_LABELS[filters.tab] ?? 'Semua Berkas'}
                                </span>
                            )}
                        </div>

                        <span className="text-xs text-slate-500 tabular-nums">
                            {pagination.total ?? items.length} berkas ditemukan
                        </span>
                    </div>

                    {/* Group Tabs */}
                    <div className="app-tab-bar">
                        {TABS.map((tab) => {
                            const isActive = (filters.tab ?? 'semua') === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => applyFilters({ tab: tab.key, page: 1 })}
                                    className={`relative app-tab ${isActive ? 'text-[#0F2357]' : ''}`}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="arsip-tab-indicator"
                                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                            className="absolute inset-0 rounded-lg bg-white shadow-[0_4px_12px_-6px_rgba(15,35,87,0.35)] ring-1 ring-slate-200/80"
                                        />
                                    )}
                                    <span className="relative z-10">{tab.label}</span>
                                    <span
                                        className={`relative z-10 rounded-full px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                                            isActive
                                                ? 'bg-blue-50 text-blue-700'
                                                : 'bg-slate-200/70 text-slate-600'
                                        }`}
                                    >
                                        {groupCounts[tab.key] ?? 0}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Table / Grid Card */}
                    <div className="overflow-hidden app-card">
                {/* Filter Bar */}
                <div className="grid grid-cols-1 gap-2.5 border-b border-slate-200/80 p-3 sm:flex sm:flex-wrap sm:items-center sm:p-4">
                    <div className="relative w-full sm:min-w-[200px] sm:flex-1">
                        <Icon
                            name="search"
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nomor, perihal, pengirim..."
                            className="app-input-compact pl-9"
                        />
                    </div>

                    <select
                        value={filters.period_id ?? ''}
                        onChange={(e) => applyFilters({ period_id: e.target.value, page: 1 })}
                        className="w-full app-input-compact font-medium sm:w-auto"
                    >
                        <option value="">Semua Periode</option>
                        {periods.map((period) => (
                            <option key={period.id} value={period.id}>
                                {period.nama} ({period.status})
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.kode ?? ''}
                        onChange={(e) => applyFilters({ kode: e.target.value, page: 1 })}
                        className="w-full app-input-compact font-medium sm:w-auto"
                    >
                        <option value="">Semua Kode</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.kode}>
                                {category.kode} — {category.nama}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.klasifikasi ?? ''}
                        onChange={(e) => applyFilters({ klasifikasi: e.target.value, page: 1 })}
                        className="w-full app-input-compact font-medium sm:w-auto"
                    >
                        <option value="">Semua Klasifikasi</option>
                        <option value="umum">Umum</option>
                        <option value="unit">Unit</option>
                        <option value="keuangan">Keuangan</option>
                        <option value="terbatas">Terbatas</option>
                    </select>

                    <div className="inline-flex w-full justify-center rounded-xl border border-slate-200/90 bg-slate-50 p-0.5 sm:w-auto">
                        <button
                            type="button"
                            onClick={() => setViewMode('list')}
                            title="Tampilan tabel"
                            aria-label="Tampilan tabel"
                            aria-pressed={viewMode === 'list'}
                            className={`rounded-lg p-1.5 transition ${
                                viewMode === 'list'
                                    ? 'app-tab-active text-blue-600'
                                    : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <Icon name="list" className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            title="Tampilan kartu"
                            aria-label="Tampilan kartu"
                            aria-pressed={viewMode === 'grid'}
                            className={`rounded-lg p-1.5 transition ${
                                viewMode === 'grid'
                                    ? 'app-tab-active text-blue-600'
                                    : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <Icon name="grid" className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* List View */}
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                            <Icon name="archive" className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-xs font-bold text-slate-700">Belum ada arsip ditemukan</p>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            {pagination.total === 0
                                ? 'Belum ada dokumen pada tabel arsip. Unggah dokumen baru untuk mulai mengisi repositori.'
                                : 'Tidak ada berkas yang cocok dengan filter yang dipilih.'}
                        </p>
                    </div>
                ) : viewMode === 'list' && filters.tab === 'surat_keluar' ? (
                    <>
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-sm leading-6 text-slate-700">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    <th className="py-3 px-4">Nomor Surat</th>
                                    <th className="py-3 px-4">Perihal</th>
                                    <th className="py-3 px-4">Kode &middot; Jenis</th>
                                    <th className="py-3 px-4">Periode</th>
                                    <th className="py-3 px-4">Klasifikasi</th>
                                    <th className="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {items.map((item) => {
                                    const klasifikasi = KLASIFIKASI_STYLES[item.klasifikasi] ?? {
                                        label: item.klasifikasi,
                                        textClass: 'text-slate-600',
                                    };
                                    const jenisText =
                                        CATEGORY_SHORT_NAMES[item.kode] ?? item.kategori_nama ?? '—';

                                    return (
                                        <tr key={item.key} className="transition hover:bg-slate-50/70">
                                            <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-blue-600">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <span>{item.nomor ?? 'Belum bernomor'}</span>
                                                    {item.nomor && (
                                                        <CopyButton text={item.nomor} label="Salin nomor" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-3 py-3.5 font-semibold text-slate-900">
                                                {item.perihal}
                                            </td>
                                            <td className="px-3 py-3.5 text-slate-600">
                                                {item.kode ? `${item.kode} · ${jenisText}` : '—'}
                                            </td>
                                            <td className="px-3 py-3.5 text-slate-600">
                                                {item.periode ?? '—'}
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <span className={`font-semibold ${klasifikasi.textClass}`}>
                                                    {klasifikasi.label}
                                                </span>
                                            </td>
                                            <td className="py-3.5 pl-3 pr-5 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewItem(item)}
                                                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                                    >
                                                        Lihat PDF
                                                    </button>
                                                    <a
                                                        href={item.download_url}
                                                        title="Unduh berkas"
                                                        aria-label="Unduh berkas"
                                                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                                    >
                                                        <Icon name="download" className="h-3.5 w-3.5" />
                                                        <span>Unduh</span>
                                                    </a>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div className="divide-y divide-slate-100 md:hidden">
                        {items.map((item) => {
                            const klasifikasi = KLASIFIKASI_STYLES[item.klasifikasi] ?? {
                                label: item.klasifikasi,
                                textClass: 'text-slate-600',
                            };
                            const jenisText =
                                CATEGORY_SHORT_NAMES[item.kode] ?? item.kategori_nama ?? '—';

                            return (
                                <div key={item.key} className="p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="break-words text-xs font-semibold text-blue-600">
                                                {item.nomor ?? 'Belum bernomor'}
                                            </p>
                                            <p className="mt-1 break-words text-xs font-semibold text-slate-900">
                                                {item.perihal}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 text-xs font-semibold ${klasifikasi.textClass}`}
                                        >
                                            {klasifikasi.label}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-600">
                                        {item.kode ? `${item.kode} · ${jenisText}` : '—'} &bull;{' '}
                                        {item.periode ?? '—'}
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <Link
                                            href={item.detail_url ?? item.preview_url}
                                            className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                        >
                                            Lihat
                                        </Link>
                                        <a
                                            href={item.download_url}
                                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                        >
                                            <Icon name="download" className="h-3.5 w-3.5" />
                                            Unduh
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    </>
                ) : viewMode === 'list' ? (
                    <>
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-sm leading-6 text-slate-700">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    <th className="py-3 px-4">Nomor / Kode</th>
                                    <th className="py-3 px-4">Perihal Dokumen</th>
                                    <th className="py-3 px-4">Periode / Kelompok</th>
                                    <th className="py-3 px-4">Klasifikasi</th>
                                    <th className="py-3 px-4">Tanggal / Berkas</th>
                                    <th className="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {items.map((item) => {
                                    const klasifikasi = KLASIFIKASI_STYLES[item.klasifikasi] ?? {
                                        label: item.klasifikasi,
                                        textClass: 'text-slate-600',
                                    };
                                    const isArsipLama = item.group === 'arsip_lama';
                                    const nomorText =
                                        item.group === 'surat_masuk' && item.nomor
                                            ? `${item.nomor} (Asal)`
                                            : item.nomor ?? item.kode ?? '—';
                                    const groupLabel =
                                        item.group === 'dokumen_organisasi'
                                            ? item.jenis_dokumen
                                            : GROUP_LABELS[item.group] ?? item.group;

                                    return (
                                        <tr key={item.key} className="transition hover:bg-slate-50/70">
                                            <td className="py-3.5 pl-5 pr-4 font-semibold text-blue-600">
                                                {nomorText}
                                            </td>
                                            <td className="px-3 py-3.5 font-semibold text-slate-900">
                                                {item.perihal}
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <span
                                                    className={
                                                        isArsipLama
                                                            ? 'font-semibold text-amber-600'
                                                            : 'text-slate-600'
                                                    }
                                                >
                                                    {item.periode ?? '—'} &bull; {groupLabel}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <span className={`font-semibold ${klasifikasi.textClass}`}>
                                                    {klasifikasi.label}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3.5 text-slate-600">
                                                {formatDate(item.tanggal)}
                                                {item.berkas_ukuran
                                                    ? ` • ${formatSize(item.berkas_ukuran)}`
                                                    : ''}
                                            </td>
                                            <td className="py-3.5 pl-3 pr-5 text-right">
                                                <ArchiveActions
                                                    item={item}
                                                    onPreview={setPreviewItem}
                                                    isAdmin={isAdmin}
                                                    onDelete={setDeleteTarget}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div className="divide-y divide-slate-100 md:hidden">
                        {items.map((item) => {
                            const klasifikasi = KLASIFIKASI_STYLES[item.klasifikasi] ?? {
                                label: item.klasifikasi,
                                textClass: 'text-slate-600',
                            };
                            const isArsipLama = item.group === 'arsip_lama';
                            const nomorText =
                                item.group === 'surat_masuk' && item.nomor
                                    ? `${item.nomor} (Asal)`
                                    : item.nomor ?? item.kode ?? '—';
                            const groupLabel =
                                item.group === 'dokumen_organisasi'
                                    ? item.jenis_dokumen
                                    : GROUP_LABELS[item.group] ?? item.group;

                            return (
                                <div key={item.key} className="p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {item.kode ? (
                                                    <span
                                                        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-md border px-1.5 text-xs font-extrabold ${
                                                            CATEGORY_BADGE_STYLES[item.kode] ??
                                                            'bg-slate-100 text-slate-700 border-slate-200'
                                                        }`}
                                                    >
                                                        {item.kode}
                                                    </span>
                                                ) : null}
                                                <span className="break-words text-xs font-semibold text-blue-600">
                                                    {nomorText}
                                                </span>
                                            </div>
                                            <p className="mt-1 break-words text-xs font-semibold text-slate-900">
                                                {item.perihal}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 text-xs font-semibold ${klasifikasi.textClass}`}
                                        >
                                            {klasifikasi.label}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-600">
                                        <span
                                            className={
                                                isArsipLama ? 'font-semibold text-amber-600' : ''
                                            }
                                        >
                                            {item.periode ?? '—'} &bull; {groupLabel}
                                        </span>
                                        <br />
                                        {formatDate(item.tanggal)}
                                        {item.berkas_ukuran
                                            ? ` • ${formatSize(item.berkas_ukuran)}`
                                            : ''}
                                    </p>
                                    <div className="mt-3">
                                        <ArchiveActions item={item} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    </>
                ) : (
                    <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
                        {items.map((item) => {
                            const klasifikasi = KLASIFIKASI_STYLES[item.klasifikasi] ?? {
                                label: item.klasifikasi,
                                textClass: 'text-slate-600',
                            };
                            const isArsipLama = item.group === 'arsip_lama';

                            return (
                                <div
                                    key={item.key}
                                    className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                                            <span className="break-words text-blue-600">
                                                {item.nomor ?? item.kode ?? 'Tanpa nomor'}
                                            </span>
                                            <span className="text-slate-300">&bull;</span>
                                            <span
                                                className={
                                                    isArsipLama
                                                        ? 'text-amber-600'
                                                        : klasifikasi.textClass
                                                }
                                            >
                                                {isArsipLama ? 'Arsip Lama' : klasifikasi.label}
                                            </span>
                                        </div>

                                        <p className="mt-2.5 line-clamp-2 text-sm font-bold text-slate-900">
                                            {item.perihal}
                                        </p>

                                        <p className="mt-1.5 text-xs text-slate-600">
                                            {item.periode ?? '—'} &bull; {formatDate(item.tanggal)} &bull;{' '}
                                            {item.berkas_ext ?? 'PDF'}{' '}
                                            {item.berkas_ukuran ? formatSize(item.berkas_ukuran) : ''}
                                        </p>
                                    </div>

                                    <div className="mt-4 flex items-center gap-2.5 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewItem(item)}
                                            className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                        >
                                            Pratinjau
                                        </button>
                                        <a
                                            href={item.download_url}
                                            className="inline-flex flex-1 items-center justify-center rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                        >
                                            Unduh Berkas
                                        </a>
                                        {isAdmin && item.delete_url && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeleteTarget({
                                                        delete_url: item.delete_url,
                                                        label: item.perihal,
                                                        sublabel: item.berkas || item.nomor,
                                                    })
                                                }
                                                className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Footer: Audit Note + Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-200/80 bg-slate-50/50 p-4 sm:px-5 sm:py-3.5 lg:flex-row lg:items-center lg:justify-between">
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                        <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>
                            Semua akses pratinjau dan unduhan berkas privat tercatat otomatis pada Log Audit (hanya
                            baca).
                        </span>
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
                        <span className="text-xs text-slate-500">
                            {pagination.total
                                ? `Menampilkan ${pagination.from ?? 1}–${pagination.to ?? pagination.total} dari ${pagination.total}`
                                : '0 arsip'}
                        </span>
                        {lastPage > 1 && (
                            <div className="inline-flex flex-wrap items-center gap-1">
                                <button
                                    type="button"
                                    disabled={activePage <= 1}
                                    onClick={() => applyFilters({ page: activePage - 1 })}
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
                                    aria-label="Halaman sebelumnya"
                                >
                                    &lsaquo;
                                </button>
                                {pageItems.map((page) =>
                                    typeof page === 'string' ? (
                                        <span key={page} className="px-1 text-xs text-slate-400">
                                            &hellip;
                                        </span>
                                    ) : (
                                        <button
                                            key={page}
                                            type="button"
                                            onClick={() => applyFilters({ page })}
                                            className={`min-w-7 rounded-lg border px-2 py-1 text-xs font-semibold transition ${
                                                page === activePage
                                                    ? 'app-tab-active'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ),
                                )}
                                <button
                                    type="button"
                                    disabled={activePage >= lastPage}
                                    onClick={() => applyFilters({ page: activePage + 1 })}
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
                                    aria-label="Halaman berikutnya"
                                >
                                    &rsaquo;
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
                </>
            )}

            <UploadArchiveModal
                open={showUploadModal}
                onClose={() => setShowUploadModal(false)}
                periods={periods}
                categories={categories}
            />

            {previewItem && (
                <Suspense fallback={null}>
                    <DocumentPreviewModal
                        open={Boolean(previewItem)}
                        onClose={() => setPreviewItem(null)}
                        item={previewItem}
                    />
                </Suspense>
            )}

            <DeleteConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                target={deleteTarget}
            />
        </AuthenticatedLayout>
    );
}
