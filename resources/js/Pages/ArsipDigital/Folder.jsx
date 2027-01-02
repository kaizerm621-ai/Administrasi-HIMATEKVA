import DeleteConfirmModal from '@/Components/Modals/DeleteConfirmModal';
import UploadArchiveModal from '@/Components/Modals/UploadArchiveModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { lazy, Suspense, useEffect, useState } from 'react';

const DocumentPreviewModal = lazy(() => import('@/Components/Modals/DocumentPreviewModal'));

const KLASIFIKASI_STYLES = {
    umum: { label: 'Umum', textClass: 'text-emerald-600' },
    unit: { label: 'Unit', textClass: 'text-blue-600' },
    keuangan: { label: 'Keuangan', textClass: 'text-amber-600' },
    terbatas: { label: 'Terbatas', textClass: 'text-rose-600' },
};

const CATEGORY_BADGE_STYLES = {
    A: 'bg-blue-50 text-blue-700 border-blue-200/70',
    B: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    C: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    D: 'bg-amber-50 text-amber-700 border-amber-200/70',
    E: 'bg-violet-50 text-violet-700 border-violet-200/70',
};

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
        grid: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z',
        list: 'M4 6h16M4 12h16M4 18h16',
        archive: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4',
        mail: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
        doc: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    };

    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={paths[name] ?? paths.doc} />
        </svg>
    );
}

export default function ArsipDigitalFolder({
    folder = {},
    items = [],
    pagination = {},
    filters = {},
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
            q: filters.q ?? '',
            period_id: filters.period_id ?? '',
            klasifikasi: filters.klasifikasi ?? '',
            ...changes,
        };
        router.get(route('arsip.folder', folder.slug), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const badgeClass = folder.kode
        ? CATEGORY_BADGE_STYLES[folder.kode] ?? 'bg-slate-100 text-slate-700 border-slate-200'
        : folder.slug === 'arsip-lama'
          ? 'bg-amber-50 text-amber-700 border-amber-200/70'
          : 'bg-sky-50 text-sky-700 border-sky-200/70';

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
            if (page - previous > 1) result.push(`gap-${page}`);
            result.push(page);
            previous = page;
        });
        return result;
    })();

    return (
        <AuthenticatedLayout>
            <Head title={`${folder.title ?? 'Folder'} - Arsip Digital`} />

            {/* Breadcrumb + Back */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <Link
                        href={route('arsip.index')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        <span>&larr;</span>
                        <span>Semua Folder</span>
                    </Link>
                    <span>/</span>
                    <Link href={route('arsip.index')} className="hover:text-slate-700">
                        Arsip Digital
                    </Link>
                    <span>/</span>
                    <span className="font-semibold text-slate-800">{folder.title}</span>
                </div>
            </div>

            {/* Folder Header */}
            <div className="app-page-header">
                <div className="flex items-start gap-3.5">
                    <span
                        className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-base font-extrabold ${badgeClass}`}
                    >
                        {folder.kode ? (
                            folder.kode
                        ) : (
                            <Icon
                                name={
                                    folder.slug === 'surat-masuk'
                                        ? 'mail'
                                        : folder.slug === 'arsip-lama'
                                          ? 'archive'
                                          : 'doc'
                                }
                                className="h-5 w-5"
                            />
                        )}
                    </span>
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="app-page-title">{folder.title}</h1>
                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-sans text-xs font-bold tabular-nums text-slate-700">
                                {folder.total_count ?? 0} berkas
                            </span>
                        </div>
                        <p className="app-page-subtitle">{folder.subtitle}</p>
                    </div>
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

            {/* Single Toolbar + Content Card */}
            <div className="overflow-hidden app-card">
                <div className="grid grid-cols-1 gap-2.5 border-b border-slate-200/80 p-3 sm:flex sm:flex-wrap sm:items-center sm:p-4">
                    <div className="relative w-full sm:min-w-[220px] sm:flex-1">
                        <Icon
                            name="search"
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nomor surat, perihal, pengirim..."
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

                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                            <Icon name="archive" className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-xs font-bold text-slate-700">
                            Belum ada berkas di folder ini
                        </p>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            {folder.total_count === 0
                                ? 'Belum ada arsip yang tercatat pada kategori ini.'
                                : 'Tidak ada berkas yang cocok dengan filter pencarian.'}
                        </p>
                    </div>
                ) : viewMode === 'list' ? (
                    <>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm leading-6 text-slate-700">
                                <thead>
                                    <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        <th className="py-3 px-4">Nomor / Kode</th>
                                        <th className="py-3 px-4">Perihal Dokumen</th>
                                        <th className="py-3 px-4">Periode / Keterangan</th>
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
                                        return (
                                            <tr key={item.key} className="transition hover:bg-slate-50/70">
                                                <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-600">
                                                    {item.nomor ?? item.kode ?? 'Tanpa nomor'}
                                                </td>
                                                <td className="py-3.5 px-4 font-semibold text-slate-900">
                                                    {item.perihal}
                                                </td>
                                                <td className="py-3.5 px-4 text-xs text-slate-600">
                                                    {item.periode ?? '—'} &bull; {item.keterangan ?? '—'}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className={`text-xs font-semibold ${klasifikasi.textClass}`}>
                                                        {klasifikasi.label}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-xs text-slate-600">
                                                    {formatDate(item.tanggal)} &bull;{' '}
                                                    {item.berkas_ukuran ? formatSize(item.berkas_ukuran) : '—'}
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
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
                                                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                                        >
                                                            <Icon name="download" className="h-3.5 w-3.5" />
                                                            <span>Unduh</span>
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
                                                                className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                                                            >
                                                                Hapus
                                                            </button>
                                                        )}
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
                                return (
                                    <div key={item.key} className="p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="break-words font-mono text-xs font-semibold text-blue-600">
                                                    {item.nomor ?? item.kode ?? 'Tanpa nomor'}
                                                </p>
                                                <p className="mt-1 break-words text-xs font-semibold text-slate-900">
                                                    {item.perihal}
                                                </p>
                                            </div>
                                            <span className={`shrink-0 text-xs font-semibold ${klasifikasi.textClass}`}>
                                                {klasifikasi.label}
                                            </span>
                                        </div>
                                        <p className="mt-2 text-xs text-slate-600">
                                            {item.periode ?? '—'} &bull; {formatDate(item.tanggal)} &bull;{' '}
                                            {item.berkas_ukuran ? formatSize(item.berkas_ukuran) : '—'}
                                        </p>
                                        <div className="mt-3 flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setPreviewItem(item)}
                                                className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                            >
                                                Lihat PDF
                                            </button>
                                            <a
                                                href={item.download_url}
                                                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                            >
                                                <Icon name="download" className="h-3.5 w-3.5" />
                                                <span>Unduh</span>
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
                                                    className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                                                >
                                                    Hapus
                                                </button>
                                            )}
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
                            return (
                                <div
                                    key={item.key}
                                    className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                                            <span className="break-words font-mono text-blue-600">
                                                {item.nomor ?? item.kode ?? 'Tanpa nomor'}
                                            </span>
                                            <span className="text-slate-300">&bull;</span>
                                            <span className={klasifikasi.textClass}>{klasifikasi.label}</span>
                                        </div>
                                        <p className="mt-2.5 line-clamp-2 text-sm font-bold text-slate-900">
                                            {item.perihal}
                                        </p>
                                        <p className="mt-1.5 text-xs text-slate-600">
                                            {item.periode ?? '—'} &bull; {formatDate(item.tanggal)} &bull;{' '}
                                            {item.berkas_ukuran ? formatSize(item.berkas_ukuran) : '—'}
                                        </p>
                                    </div>
                                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewItem(item)}
                                            className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                        >
                                            Lihat PDF
                                        </button>
                                        <a
                                            href={item.download_url}
                                            className="inline-flex flex-1 items-center justify-center rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                        >
                                            Unduh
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

                {lastPage > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5">
                        <span className="font-sans text-xs text-slate-500 tabular-nums">
                            Menampilkan {pagination.from ?? 0}–{pagination.to ?? 0} dari {pagination.total ?? 0} berkas
                        </span>
                        <div className="flex items-center gap-1">
                            {pageItems.map((page) =>
                                typeof page === 'string' ? (
                                    <span key={page} className="px-2 text-xs text-slate-400">
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() => applyFilters({ page })}
                                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums transition ${
                                            page === activePage
                                                ? 'app-tab-active'
                                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                ),
                            )}
                        </div>
                    </div>
                )}
            </div>

            <UploadArchiveModal
                open={showUploadModal}
                onClose={() => setShowUploadModal(false)}
                periods={periods}
                categories={categories}
                defaultCategoryId={folder.category_id ?? ''}
                defaultArchiveType={folder.slug === 'arsip-lama' ? 'arsip_lama' : 'organisasi'}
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
