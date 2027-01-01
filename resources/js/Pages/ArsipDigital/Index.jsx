import DocumentPreviewModal from '@/Components/Modals/DocumentPreviewModal';
import StatusBadge from '@/Components/StatusBadge';
import UploadArchiveModal from '@/Components/Modals/UploadArchiveModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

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
            {error && <span className="mt-1 block text-[11px] font-medium text-rose-600">{error}</span>}
        </label>
    );
}

const INPUT_CLASS =
    'app-input-compact';

function ArchiveActions({ item, onPreview }) {
    return (
        <div className="inline-flex w-full items-center gap-2 sm:w-auto">
            <button
                type="button"
                onClick={() => onPreview(item)}
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none sm:py-1"
            >
                Pratinjau
            </button>
            <a
                href={item.download_url}
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 sm:flex-none sm:py-1"
            >
                Unduh
            </a>
        </div>
    );
}

export default function ArsipDigital({
    items = [],
    pagination = {},
    filters = {},
    kpis = {},
    groupCounts = {},
    activePeriodName = '2026/2027',
    periods = [],
    categories = [],
}) {
    const { auth } = usePage().props;
    const isAdmin = Boolean(
        auth?.user?.status !== 'nonaktif' &&
            auth?.assignment &&
            (auth.assignment.admin === true ||
                auth.assignment.peran === 'sekretaris_umum'),
    );
    const [search, setSearch] = useState(filters.q ?? '');
    const [viewMode, setViewMode] = useState('list');
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [previewItem, setPreviewItem] = useState(null);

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

            {/* Ringkasan angka arsip — satu ledger */}
            <div className="app-ledger sm:grid-cols-3 xl:grid-cols-3">
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Total Arsip Tersedia</p>
                    <div>
                        <p className="app-ledger-value">{kpis.total ?? 0}</p>
                        <p className="app-ledger-note">Seluruh berkas tercatat di sistem</p>
                    </div>
                </div>
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Arsip Periode Aktif ({activePeriodName})</p>
                    <div>
                        <p className="app-ledger-value">{kpis.periode_aktif ?? 0}</p>
                        <p className="app-ledger-note text-emerald-600">Tersinkronisasi otomatis</p>
                    </div>
                </div>
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Arsip Periode Ditutup / Lama</p>
                    <div>
                        <p className="app-ledger-value">{kpis.periode_tutup_lama ?? 0}</p>
                        <p className="app-ledger-note">Hanya baca</p>
                    </div>
                </div>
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
                            className={`app-tab ${isActive ? 'app-tab-active' : ''}`}
                        >
                            <span>{tab.label}</span>
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                    isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'bg-slate-200/70 text-slate-500'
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
                            className={`rounded-lg p-1.5 transition ${
                                viewMode === 'list'
                                    ? 'app-tab-active text-blue-600'
                                    : 'text-slate-400 hover:text-slate-700'
                            }`}
                        >
                            <Icon name="list" className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            title="Tampilan kartu"
                            className={`rounded-lg p-1.5 transition ${
                                viewMode === 'grid'
                                    ? 'app-tab-active text-blue-600'
                                    : 'text-slate-400 hover:text-slate-700'
                            }`}
                        >
                            <Icon name="grid" className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* List View */}
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                            <Icon name="archive" className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-xs font-bold text-slate-700">Belum ada arsip ditemukan</p>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                            {pagination.total === 0
                                ? 'Belum ada dokumen pada tabel arsip. Unggah dokumen baru untuk mulai mengisi repositori.'
                                : 'Tidak ada berkas yang cocok dengan filter yang dipilih.'}
                        </p>
                    </div>
                ) : viewMode === 'list' && filters.tab === 'surat_keluar' ? (
                    <>
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[10px] font-extrabold uppercase tracking-[0.09em] text-slate-500">
                                    <th className="py-3 pl-5 pr-4">Nomor Surat</th>
                                    <th className="px-3 py-3">Perihal</th>
                                    <th className="px-3 py-3">Kode &middot; Jenis</th>
                                    <th className="px-3 py-3">Periode</th>
                                    <th className="px-3 py-3">Klasifikasi</th>
                                    <th className="py-3 pl-3 pr-5 text-right">Aksi</th>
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
                                            <td className="py-3.5 pl-5 pr-4 font-semibold text-blue-600">
                                                {item.nomor ?? 'Belum bernomor'}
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
                                                    <Link
                                                        href={item.detail_url ?? item.preview_url}
                                                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                                    >
                                                        Lihat
                                                    </Link>
                                                    <a
                                                        href={item.download_url}
                                                        title="Unduh berkas"
                                                        aria-label="Unduh berkas"
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-blue-200 bg-blue-50/70 text-blue-600 transition hover:bg-blue-100"
                                                    >
                                                        <Icon name="download" className="h-3.5 w-3.5" />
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
                                            className={`shrink-0 text-[11px] font-semibold ${klasifikasi.textClass}`}
                                        >
                                            {klasifikasi.label}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-[11px] text-slate-500">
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
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[10px] font-extrabold uppercase tracking-[0.09em] text-slate-500">
                                    <th className="py-3 pl-5 pr-4">Nomor / Kode</th>
                                    <th className="px-3 py-3">Perihal Dokumen</th>
                                    <th className="px-3 py-3">Periode / Kelompok</th>
                                    <th className="px-3 py-3">Klasifikasi</th>
                                    <th className="px-3 py-3">Tanggal / Berkas</th>
                                    <th className="py-3 pl-3 pr-5 text-right">Aksi</th>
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
                                            <td className="px-3 py-3.5 text-slate-500">
                                                {formatDate(item.tanggal)}
                                                {item.berkas_ukuran
                                                    ? ` • ${formatSize(item.berkas_ukuran)}`
                                                    : ''}
                                            </td>
                                            <td className="py-3.5 pl-3 pr-5 text-right">
                                                <ArchiveActions item={item} onPreview={setPreviewItem} />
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
                                                        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-md border px-1.5 text-[10px] font-extrabold ${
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
                                            className={`shrink-0 text-[11px] font-semibold ${klasifikasi.textClass}`}
                                        >
                                            {klasifikasi.label}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-[11px] text-slate-500">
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
                                    className="flex flex-col justify-between app-card p-5 transition hover:border-blue-200 hover:shadow-sm"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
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

                                        <p className="mt-1.5 text-[11px] text-slate-500">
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
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Footer: Audit Note + Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-200/80 bg-slate-50/50 p-4 sm:px-5 sm:py-3.5 lg:flex-row lg:items-center lg:justify-between">
                    <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                        <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>
                            Semua akses pratinjau dan unduhan berkas privat tercatat otomatis pada Log Audit (hanya
                            baca).
                        </span>
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
                        <span className="text-[11px] text-slate-400">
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
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
                                    aria-label="Halaman sebelumnya"
                                >
                                    &lsaquo;
                                </button>
                                {pageItems.map((page) =>
                                    typeof page === 'string' ? (
                                        <span key={page} className="px-1 text-[11px] text-slate-400">
                                            &hellip;
                                        </span>
                                    ) : (
                                        <button
                                            key={page}
                                            type="button"
                                            onClick={() => applyFilters({ page })}
                                            className={`min-w-7 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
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
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
                                    aria-label="Halaman berikutnya"
                                >
                                    &rsaquo;
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <UploadArchiveModal
                open={showUploadModal}
                onClose={() => setShowUploadModal(false)}
                periods={periods}
                categories={categories}
            />

            <DocumentPreviewModal
                open={Boolean(previewItem)}
                onClose={() => setPreviewItem(null)}
                item={previewItem}
            />
        </AuthenticatedLayout>
    );
}
