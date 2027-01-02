import { useEffect, useMemo, useState } from 'react';

export default function AuditLogDrawer({ open, onClose, auditLogs = [] }) {
    const [selectedActor, setSelectedActor] = useState('');
    const [dateRange, setDateRange] = useState('all');

    useEffect(() => {
        if (!open) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose?.();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    const actors = useMemo(() => {
        const names = new Set(
            (auditLogs ?? []).map((log) => log?.user_name).filter(Boolean),
        );
        return Array.from(names);
    }, [auditLogs]);

    const filteredLogs = useMemo(() => {
        const now = new Date();
        return (auditLogs ?? []).filter((log) => {
            if (selectedActor && log?.user_name !== selectedActor) return false;

            if (dateRange !== 'all' && log?.waktu_date) {
                const logDate = new Date(`${log.waktu_date}T00:00:00`);
                const diffDays = (now - logDate) / (1000 * 60 * 60 * 24);
                if (dateRange === '7d' && diffDays > 7) return false;
                if (dateRange === '30d' && diffDays > 30) return false;
            }

            return true;
        });
    }, [auditLogs, selectedActor, dateRange]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Log Aktivitas Audit"
        >
            <div
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
                onClick={onClose}
            />
            <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
                    <h2 className="text-base font-bold tracking-tight text-slate-900">
                        Log Aktivitas Audit (Hanya baca)
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                        <span>Tutup &times;</span>
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                    {/* Info Banner */}
                    <div className="rounded-xl bg-slate-100/80 px-4 py-3 text-xs leading-relaxed text-slate-600">
                        Audit log bersifat hanya baca dan mencatat login, unggah/unduh
                        berkas, penerbitan nomor, revisi, pembatalan, dan hak akses.
                    </div>

                    {/* Filters */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <select
                            value={selectedActor}
                            onChange={(e) => setSelectedActor(e.target.value)}
                            aria-label="Filter pelaku"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="">Semua Pelaku</option>
                            {actors.map((actor) => (
                                <option key={actor} value={actor}>
                                    {actor}
                                </option>
                            ))}
                        </select>

                        <select
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value)}
                            aria-label="Filter rentang tanggal"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="all">Semua Waktu</option>
                            <option value="7d">7 Hari Terakhir</option>
                            <option value="30d">30 Hari Terakhir</option>
                        </select>
                    </div>

                    {/* Audit Log Cards */}
                    <div className="space-y-3">
                        {filteredLogs.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-xs text-slate-600">
                                Belum ada log aktivitas audit yang sesuai filter.
                            </div>
                        ) : (
                            filteredLogs.map((log) => (
                                <div
                                    key={log?.id}
                                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-slate-900">
                                        <span>
                                            {log?.aksi ?? 'Aktivitas'}{' '}
                                            {log?.objek ? `(${log.objek})` : ''}
                                        </span>
                                        <span className="font-medium text-slate-600">
                                            &bull; {log?.waktu ?? '—'}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-600">
                                        <span className="font-semibold text-slate-800">
                                            {log?.user_name ?? 'Sistem'}
                                        </span>
                                        {log?.objek_id ? ` • ID #${log.objek_id}` : ''}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </aside>
        </div>
    );
}
