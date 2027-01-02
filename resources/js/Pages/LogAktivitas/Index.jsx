import ModalShell from '@/Components/Modals/ModalShell';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

const MODULE_OPTIONS = [
    { value: '', label: 'Semua Modul' },
    { value: 'Persuratan', label: 'Persuratan' },
    { value: 'Arsip', label: 'Arsip' },
    { value: 'Template', label: 'Template' },
    { value: 'Organisasi', label: 'Organisasi' },
];

const ACTION_OPTIONS = [
    { value: '', label: 'Semua Aksi' },
    { value: 'create', label: 'Tambah' },
    { value: 'update', label: 'Ubah' },
    { value: 'delete', label: 'Hapus' },
    { value: 'upload', label: 'Unggah' },
];

const ACTION_META = {
    create: {
        label: 'Tambah',
        badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    },
    update: {
        label: 'Ubah',
        badge: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200',
    },
    delete: {
        label: 'Hapus',
        badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    },
    upload: {
        label: 'Unggah',
        badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    },
};

export default function Index({ kpis = {}, logs = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [moduleFilter, setModuleFilter] = useState(filters.module ?? '');
    const [actionFilter, setActionFilter] = useState(filters.action ?? '');
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [selectedLog, setSelectedLog] = useState(null);

    const isFirstRender = useRef(true);

    const applyFilters = (next = {}) => {
        const params = {
            search: next.search !== undefined ? next.search : search,
            module: next.module !== undefined ? next.module : moduleFilter,
            action: next.action !== undefined ? next.action : actionFilter,
            date_from: next.date_from !== undefined ? next.date_from : dateFrom,
            date_to: next.date_to !== undefined ? next.date_to : dateTo,
        };

        const cleaned = Object.fromEntries(
            Object.entries(params).filter(([, val]) => val !== '' && val !== null && val !== undefined),
        );

        router.get(route('log-aktivitas.index'), cleaned, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return undefined;
        }
        const timer = setTimeout(() => {
            applyFilters({ search });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleReset = () => {
        setSearch('');
        setModuleFilter('');
        setActionFilter('');
        setDateFrom('');
        setDateTo('');
        router.get(route('log-aktivitas.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const hasActiveFilter = Boolean(search || moduleFilter || actionFilter || dateFrom || dateTo);
    const rows = logs?.data ?? [];
    const links = logs?.links ?? [];

    const kpiCards = [
        {
            label: 'Aktivitas Hari Ini',
            value: kpis.today_count ?? 0,
            note: 'Tercatat sejak pukul 00:00',
            accent: 'text-blue-600',
            iconBg: 'bg-blue-50 text-blue-600',
            icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
        },
        {
            label: 'Total Bulan Ini',
            value: kpis.month_count ?? 0,
            note: 'Akumulasi aktivitas bulan berjalan',
            accent: 'text-slate-900',
            iconBg: 'bg-slate-100 text-slate-700',
            icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            ),
        },
        {
            label: 'Perubahan Template',
            value: kpis.template_changes_count ?? 0,
            note: 'Pembaruan template surat & sertifikat',
            accent: 'text-amber-700',
            iconBg: 'bg-amber-50 text-amber-600',
            icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
            ),
        },
        {
            label: 'Penghapusan Data',
            value: kpis.delete_count ?? 0,
            note: 'Surat & berkas arsip yang dihapus',
            accent: 'text-rose-600',
            iconBg: 'bg-rose-50 text-rose-600',
            icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            ),
        },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Log Aktivitas" />

            <div className="space-y-6">
                {/* Header Halaman */}
                <div className="app-page-header">
                    <div>
                        <h1 className="app-page-title">Log Aktivitas</h1>
                        <p className="app-page-subtitle">
                            Riwayat perubahan data, persuratan, dan template oleh pengurus.
                        </p>
                    </div>
                </div>

                {/* 4 Kartu Statistik Ringkas */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {kpiCards.map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-500">{card.label}</p>
                                    <p className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${card.accent}`}>
                                        {card.value}
                                    </p>
                                </div>
                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}>
                                    {card.icon}
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-slate-500">{card.note}</p>
                        </div>
                    ))}
                </div>

                {/* Filter Bar */}
                <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:border-slate-300/80">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <label htmlFor="log-search" className="sr-only">
                                Cari pengguna atau keterangan
                            </label>
                            <div className="relative">
                                <svg
                                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
                                </svg>
                                <input
                                    id="log-search"
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama pengurus atau keterangan..."
                                    className="app-input-compact w-full pl-9"
                                />
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <label htmlFor="log-module" className="sr-only">
                                Modul
                            </label>
                            <select
                                id="log-module"
                                value={moduleFilter}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setModuleFilter(val);
                                    applyFilters({ module: val });
                                }}
                                className="app-input-compact w-full"
                            >
                                {MODULE_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="lg:col-span-2">
                            <label htmlFor="log-action" className="sr-only">
                                Aksi
                            </label>
                            <select
                                id="log-action"
                                value={actionFilter}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setActionFilter(val);
                                    applyFilters({ action: val });
                                }}
                                className="app-input-compact w-full"
                            >
                                {ACTION_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2 lg:col-span-3">
                            <input
                                type="date"
                                aria-label="Tanggal mulai"
                                value={dateFrom}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setDateFrom(val);
                                    applyFilters({ date_from: val });
                                }}
                                className="app-input-compact w-full min-w-0"
                            />
                            <span className="text-xs text-slate-400">s/d</span>
                            <input
                                type="date"
                                aria-label="Tanggal akhir"
                                value={dateTo}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setDateTo(val);
                                    applyFilters({ date_to: val });
                                }}
                                className="app-input-compact w-full min-w-0"
                            />
                        </div>

                        <div className="flex items-center justify-end lg:col-span-1">
                            <button
                                type="button"
                                onClick={handleReset}
                                disabled={!hasActiveFilter}
                                className="app-btn-secondary w-full justify-center whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabel Log Aktivitas */}
                <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm motion-safe:transition-all motion-safe:duration-200 hover:shadow-md hover:border-slate-300/80">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-4">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Daftar Riwayat Aktivitas
                            </h2>
                            <p className="text-xs text-slate-500">
                                Klik salah satu baris untuk melihat rincian alamat IP dan waktu lengkap.
                            </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 tabular-nums">
                            {logs?.total ?? 0} catatan
                        </span>
                    </div>

                    {rows.length === 0 ? (
                        <div className="px-6 py-14 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="mt-3 text-sm font-semibold text-slate-900">
                                {hasActiveFilter ? 'Tidak ada aktivitas yang cocok' : 'Belum ada riwayat aktivitas'}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                {hasActiveFilter
                                    ? 'Coba ubah kata kunci pencarian atau reset filter yang aktif.'
                                    : 'Aktivitas persuratan, arsip, template, dan organisasi akan tercatat otomatis di sini.'}
                            </p>
                            {hasActiveFilter && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="app-btn-secondary mt-4"
                                >
                                    Reset Filter
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Desktop & Tablet Table */}
                            <div className="hidden overflow-x-auto sm:block">
                                <table className="min-w-full divide-y divide-slate-100">
                                    <thead className="bg-slate-50/70">
                                        <tr>
                                            <th className="px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                                Waktu
                                            </th>
                                            <th className="px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                                Pengguna
                                            </th>
                                            <th className="px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                                Aksi
                                            </th>
                                            <th className="px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                                Modul
                                            </th>
                                            <th className="px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                                Keterangan
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {rows.map((item) => {
                                            const meta = ACTION_META[item.action] ?? {
                                                label: item.action,
                                                badge: 'bg-slate-100 text-slate-700',
                                            };

                                            return (
                                                <tr
                                                    key={item.id}
                                                    onClick={() => setSelectedLog(item)}
                                                    className="cursor-pointer transition-colors duration-150 hover:bg-slate-50/80"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-3.5 text-xs font-medium text-slate-600 tabular-nums">
                                                        {item.created_at}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3.5">
                                                        <div className="text-sm font-medium text-slate-900">
                                                            {item.user_name}
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            {item.user_role}
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3.5">
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
                                                        >
                                                            {meta.label}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-700">
                                                        {item.module}
                                                    </td>
                                                    <td className="px-6 py-3.5 text-sm text-slate-700">
                                                        {item.description}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Compact Card List */}
                            <div className="divide-y divide-slate-100 sm:hidden">
                                {rows.map((item) => {
                                    const meta = ACTION_META[item.action] ?? {
                                        label: item.action,
                                        badge: 'bg-slate-100 text-slate-700',
                                    };

                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setSelectedLog(item)}
                                            className="block w-full px-4 py-3.5 text-left transition-colors hover:bg-slate-50"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
                                                >
                                                    {meta.label} · {item.module}
                                                </span>
                                                <span className="text-xs text-slate-500 tabular-nums">
                                                    {item.created_at}
                                                </span>
                                            </div>
                                            <p className="mt-2 text-sm text-slate-800">
                                                {item.description}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {item.user_name} ({item.user_role})
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-3.5">
                            <p className="text-xs text-slate-500 tabular-nums">
                                Menampilkan {logs.from ?? 0}–{logs.to ?? 0} dari {logs.total ?? 0} aktivitas
                            </p>
                            <div className="flex flex-wrap items-center gap-1">
                                {links.map((link, idx) => {
                                    const label = link.label
                                        .replace('&laquo; Previous', '‹ Sebelumnya')
                                        .replace('Next &raquo;', 'Berikutnya ›');

                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                className="rounded-lg px-2.5 py-1.5 text-xs text-slate-400"
                                            >
                                                {label}
                                            </span>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveScroll
                                            preserveState
                                            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                                link.active
                                                    ? 'bg-blue-600 text-white'
                                                    : 'text-slate-600 hover:bg-slate-100'
                                            }`}
                                        >
                                            {label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Rincian Aktivitas */}
            <ModalShell
                open={Boolean(selectedLog)}
                onClose={() => setSelectedLog(null)}
                title="Rincian Aktivitas"
                subtitle="Informasi lengkap catatan aktivitas pengurus."
                maxWidth="max-w-md"
            >
                {selectedLog && (
                    <div className="mt-4 space-y-4">
                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3 text-sm">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-slate-500">Waktu Lengkap</span>
                                <span className="font-medium text-slate-800 tabular-nums">
                                    {selectedLog.created_at_full}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-slate-500">Pengguna</span>
                                <span className="font-medium text-slate-800">
                                    {selectedLog.user_name} ({selectedLog.user_role})
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-slate-500">Modul & Aksi</span>
                                <span className="font-medium text-slate-800">
                                    {selectedLog.module} · {(ACTION_META[selectedLog.action]?.label ?? selectedLog.action)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-slate-500">Alamat IP</span>
                                <span className="font-mono text-xs text-slate-700">
                                    {selectedLog.ip_address || 'Tidak tercatat'}
                                </span>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500">Keterangan</p>
                            <p className="mt-1 rounded-xl border border-slate-200/80 bg-white p-3 text-sm text-slate-800">
                                {selectedLog.description}
                            </p>
                        </div>

                        <div className="flex justify-end pt-1">
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                className="app-btn-secondary"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                )}
            </ModalShell>
        </AuthenticatedLayout>
    );
}
