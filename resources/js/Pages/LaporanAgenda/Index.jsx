import ExportAgendaModal from '@/Components/Modals/ExportAgendaModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_BADGE_STYLES = {
    Diajukan: 'bg-amber-50 text-amber-700',
    Bernomor: 'bg-sky-50 text-sky-700',
    Dibatalkan: 'bg-rose-50 text-rose-600',
    Diarsipkan: 'bg-emerald-50 text-emerald-700',
    'Perlu Revisi': 'bg-amber-50 text-amber-700',
    Draf: 'bg-slate-100 text-slate-600',
};

const STATUS_LABELS = {
    Dibatalkan: 'Batal',
};

export default function LaporanAgendaIndex({
    filters = {},
    availableYears = [],
    categories = [],
    kpis = {},
    letters = { data: [], links: [], total: 0 },
}) {
    const [localFilters, setLocalFilters] = useState({
        tahun: filters.tahun ?? '',
        kode: filters.kode ?? '',
        dari_tanggal: filters.dari_tanggal ?? '',
        sampai_tanggal: filters.sampai_tanggal ?? '',
        status: filters.status ?? '',
    });
    const [exportModal, setExportModal] = useState({
        open: false,
        format: 'xlsx',
    });

    const applyFilters = (nextFilters) => {
        setLocalFilters(nextFilters);
        router.get(route('laporan.index'), nextFilters, {
            preserveState: true,
            replace: true,
        });
    };

    const handleReset = () => {
        const defaultYear = availableYears[0] ?? '2026';
        const resetState = {
            tahun: defaultYear,
            kode: '',
            dari_tanggal: '',
            sampai_tanggal: '',
            status: '',
        };
        applyFilters(resetState);
    };

    const buildExportUrl = (routeName) => {
        const params = new URLSearchParams();
        Object.entries(localFilters).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });
        const query = params.toString();
        return route(routeName) + (query ? `?${query}` : '');
    };

    const displayedRows = letters.data ?? [];
    const totalRows = letters.total ?? displayedRows.length;

    return (
        <AuthenticatedLayout>
            <Head title="Laporan Agenda - HIMATEKVA" />

            {/* Header */}
            <div className="app-page-header">
                <div>
                    <h1 className="app-page-title">
                        Laporan Agenda
                    </h1>
                    <p className="app-page-subtitle">
                        Rekapitulasi buku agenda surat keluar &amp; masuk per tahun dengan dukungan ekspor
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
                    <a
                        href={buildExportUrl('laporan.print')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="app-btn-secondary w-full sm:w-auto"
                    >
                        <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span>Cetak Buku Agenda (PDF)</span>
                    </a>

                    <button
                        type="button"
                        onClick={() =>
                            setExportModal({ open: true, format: 'csv' })
                        }
                        className="app-btn-secondary w-full sm:w-auto"
                    >
                        <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        <span>Ekspor CSV</span>
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setExportModal({ open: true, format: 'xlsx' })
                        }
                        className="app-btn-primary w-full sm:w-auto"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Ekspor XLSX</span>
                    </button>
                </div>
            </div>

            {/* Ringkasan angka agenda — kartu metrik terpisah */}
            <div className="app-ledger">
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Total Nomor Terbit</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">{kpis.total_nomor_terbit ?? 0}</p>
                        <p className="app-ledger-note">Rekapitulasi tahun berjalan</p>
                    </div>
                </div>
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Surat Diarsipkan</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">{kpis.surat_diarsipkan ?? 0}</p>
                        <p className="app-ledger-note">{kpis.archived_percent ?? '0,0'}% selesai &amp; final</p>
                    </div>
                </div>
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Dalam Proses / Revisi</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">{kpis.dalam_proses_revisi ?? 0}</p>
                        <p className="app-ledger-note">{(kpis.dalam_proses_revisi ?? 0) === 0 ? 'Tidak ada proses/revisi' : 'Menunggu persetujuan & revisi'}</p>
                    </div>
                </div>
                <div className="app-ledger-cell">
                    <p className="app-ledger-label">Surat Dibatalkan</p>
                    <div className="mt-3">
                        <p className="app-ledger-value">{kpis.surat_dibatalkan ?? 0}</p>
                        <p className="app-ledger-note">{(kpis.surat_dibatalkan ?? 0) === 0 ? 'Tidak ada pembatalan' : 'Nomor tidak dipakai ulang'}</p>
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col gap-3 app-card p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
                <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                    <select
                        value={localFilters.tahun}
                        onChange={(e) =>
                            applyFilters({ ...localFilters, tahun: e.target.value })
                        }
                        className="app-input-compact font-medium sm:w-auto"
                    >
                        <option value="all">Semua Tahun</option>
                        {availableYears.map((yr) => (
                            <option key={yr} value={yr}>
                                Tahun {yr}
                            </option>
                        ))}
                    </select>

                    <select
                        value={localFilters.kode}
                        onChange={(e) =>
                            applyFilters({ ...localFilters, kode: e.target.value })
                        }
                        className="app-input-compact font-medium sm:w-auto"
                    >
                        <option value="">Semua Kode (A–E)</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.kode}>
                                {cat.kode} — {cat.nama}
                            </option>
                        ))}
                    </select>

                    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
                        <input
                            type="date"
                            value={localFilters.dari_tanggal}
                            onChange={(e) =>
                                applyFilters({
                                    ...localFilters,
                                    dari_tanggal: e.target.value,
                                })
                            }
                            aria-label="Dari tanggal"
                            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-slate-700 focus:ring-0"
                        />
                        <span className="text-xs text-slate-400">–</span>
                        <input
                            type="date"
                            value={localFilters.sampai_tanggal}
                            onChange={(e) =>
                                applyFilters({
                                    ...localFilters,
                                    sampai_tanggal: e.target.value,
                                })
                            }
                            aria-label="Sampai tanggal"
                            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-slate-700 focus:ring-0"
                        />
                    </div>

                    <select
                        value={localFilters.status}
                        onChange={(e) =>
                            applyFilters({ ...localFilters, status: e.target.value })
                        }
                        className="app-input-compact font-medium sm:w-auto"
                    >
                        <option value="">Semua Status (termasuk Batal)</option>
                        <option value="Diajukan">Diajukan</option>
                        <option value="Bernomor">Bernomor</option>
                        <option value="Perlu Revisi">Perlu Revisi</option>
                        <option value="Diarsipkan">Diarsipkan</option>
                        <option value="Dibatalkan">Batal</option>
                        <option value="Draf">Draf</option>
                    </select>
                </div>

                <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-1.5 self-start text-xs font-medium text-slate-600 transition hover:text-slate-800 sm:self-auto"
                >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Reset Filter</span>
                </button>
            </div>

            {/* Table Card */}
            <div className="min-w-0 app-card p-4 sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                        Pratinjau Buku Agenda Surat ({localFilters.tahun === 'all' ? 'Semua Tahun' : localFilters.tahun})
                    </h2>
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                        Menampilkan {displayedRows.length} dari {totalRows} baris
                    </span>
                </div>

                <div className="mt-4 hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm leading-6 text-slate-700">
                        <thead>
                            <tr className="border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="py-3 px-4">No. Urut</th>
                                <th className="py-3 px-4">Nomor Surat</th>
                                <th className="py-3 px-4">Tanggal</th>
                                <th className="py-3 px-4">Perihal &amp; Kegiatan</th>
                                <th className="py-3 px-4">Jalur</th>
                                <th className="py-3 px-4 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {displayedRows.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-12 text-center text-xs text-slate-400"
                                    >
                                        Belum ada data surat yang sesuai dengan filter ini.
                                    </td>
                                </tr>
                            ) : (
                                displayedRows.map((row) => {
                                    const isCancelled = row.status === 'Dibatalkan';
                                    return (
                                        <tr
                                            key={row.id}
                                            className="transition hover:bg-slate-50/70"
                                        >
                                            <td
                                                className={`py-3.5 pr-4 font-medium tabular-nums ${
                                                    isCancelled
                                                        ? 'text-slate-400'
                                                        : 'text-slate-700'
                                                }`}
                                            >
                                                {row.urutan}
                                            </td>
                                            <td
                                                className={`px-3 py-3.5 font-medium ${
                                                    isCancelled
                                                        ? 'text-slate-400 line-through'
                                                        : 'text-blue-600'
                                                }`}
                                            >
                                                {row.nomor}
                                            </td>
                                            <td className="px-3 py-3.5 whitespace-nowrap text-slate-600">
                                                {row.tanggal}
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <div className="font-semibold text-slate-900">
                                                    {row.perihal}
                                                </div>
                                                {row.nama_kegiatan && (
                                                    <div className="mt-0.5 text-xs text-slate-600">
                                                        {row.nama_kegiatan}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-3 py-3.5 text-slate-600">
                                                {row.jalur}
                                            </td>
                                            <td className="py-3.5 pl-3 text-right">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        STATUS_BADGE_STYLES[row.status] ??
                                                        'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {STATUS_LABELS[row.status] ?? row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="mt-4 space-y-3 md:hidden">
                    {displayedRows.length === 0 ? (
                        <div className="app-empty px-4 py-8">
                            <p className="text-xs font-semibold text-slate-700">Belum ada data surat yang sesuai</p>
                            <p className="mt-1 text-xs text-slate-600">Ubah tahun atau kata kunci filter untuk melihat catatan lain.</p>
                        </div>
                    ) : (
                        displayedRows.map((row) => {
                            const isCancelled = row.status === 'Dibatalkan';
                            return (
                                <div
                                    key={row.id}
                                    className="border-b border-slate-100 bg-white p-3.5 transition-colors last:border-b-0 hover:bg-slate-50/70"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div
                                                className={`break-words text-xs font-semibold ${
                                                    isCancelled
                                                        ? 'text-slate-400 line-through'
                                                        : 'text-blue-600'
                                                }`}
                                            >
                                                {row.nomor}
                                            </div>
                                            <div className="mt-1 break-words text-xs font-semibold text-slate-900">
                                                {row.perihal}
                                            </div>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                STATUS_BADGE_STYLES[row.status] ??
                                                'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {STATUS_LABELS[row.status] ?? row.status}
                                        </span>
                                    </div>
                                    {row.nama_kegiatan && (
                                        <div className="mt-1 break-words text-xs text-slate-600">
                                            {row.nama_kegiatan}
                                        </div>
                                    )}
                                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                                        <span className="font-medium tabular-nums text-slate-600">
                                            No. {row.urutan}
                                        </span>
                                        <span>&bull;</span>
                                        <span>{row.tanggal}</span>
                                        <span>&bull;</span>
                                        <span>{row.jalur}</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Footer Note + Pagination */}
                <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                        <svg className="h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>
                            Nomor surat yang berstatus Batal tetap tercatat dalam buku agenda dan tidak dipakai ulang.
                        </span>
                    </div>

                    {letters.links && letters.links.length > 3 && (
                        <div className="flex flex-wrap items-center gap-1">
                            {letters.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    preserveState
                                    className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg px-2 text-xs font-medium transition ${
                                        link.active
                                            ? 'app-tab-active'
                                            : link.url
                                            ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                            : 'cursor-not-allowed border border-slate-100 bg-slate-50 text-slate-300'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <ExportAgendaModal
                open={exportModal.open}
                onClose={() =>
                    setExportModal((prev) => ({ ...prev, open: false }))
                }
                filters={localFilters}
                totalRows={totalRows}
                initialFormat={exportModal.format}
            />
        </AuthenticatedLayout>
    );
}
