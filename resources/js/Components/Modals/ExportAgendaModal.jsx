import { toast } from '@/Components/Toast';
import ModalShell from './ModalShell';
import { useEffect, useState } from 'react';

export default function ExportAgendaModal({
    open,
    onClose,
    filters = {},
    totalRows = 0,
    initialFormat = 'xlsx',
}) {
    const [format, setFormat] = useState(initialFormat);

    useEffect(() => {
        if (open) setFormat(initialFormat);
    }, [open, initialFormat]);

    const tahunLabel =
        filters.tahun === 'all' || !filters.tahun
            ? 'Semua Tahun'
            : `Tahun ${filters.tahun}`;
    const kodeLabel = filters.kode
        ? `Kode ${filters.kode}`
        : 'Semua Kode (A–E)';
    const dateRangeLabel =
        filters.dari_tanggal || filters.sampai_tanggal
            ? `${filters.dari_tanggal || 'Awal'} s.d. ${filters.sampai_tanggal || 'Akhir'}`
            : 'Sepanjang Tahun Berjalan';

    const handleDownload = () => {
        const routeName =
            format === 'xlsx' ? 'laporan.export.xlsx' : 'laporan.export.csv';
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });
        const query = params.toString();
        const url = route(routeName) + (query ? `?${query}` : '');

        const tahun =
            filters.tahun && filters.tahun !== 'all'
                ? filters.tahun
                : new Date().getFullYear();
        toast.export(tahun);

        window.location.href = url;
        onClose?.();
    };

    return (
        <ModalShell
            open={open}
            onClose={onClose}
            title="Ekspor Buku Agenda Surat"
            maxWidth="max-w-lg"
        >
            <div className="space-y-4">
                {/* Summary Box */}
                <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs text-slate-700">
                    <p>
                        &bull; Tahun &amp; Kode:{' '}
                        <span className="font-semibold text-slate-900">
                            {tahunLabel} &bull; {kodeLabel}
                        </span>
                    </p>
                    <p>
                        &bull; Rentang Tanggal:{' '}
                        <span className="font-semibold text-slate-900">
                            {dateRangeLabel}
                        </span>
                    </p>
                    <p>
                        &bull; Cakupan Data:{' '}
                        <span className="font-semibold text-slate-900">
                            Total {totalRows} baris (termasuk surat berstatus Batal)
                        </span>
                    </p>
                </div>

                {/* Format Radio Box */}
                <div className="flex flex-wrap items-center gap-5 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 text-xs">
                    <span className="font-bold text-blue-900">
                        Pilih Format Ekspor:
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-blue-900">
                        <input
                            type="radio"
                            name="export_format"
                            value="xlsx"
                            checked={format === 'xlsx'}
                            onChange={() => setFormat('xlsx')}
                            className="border-blue-400 text-blue-600 focus:ring-blue-500"
                        />
                        <span>XLSX (Excel)</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-blue-900">
                        <input
                            type="radio"
                            name="export_format"
                            value="csv"
                            checked={format === 'csv'}
                            onChange={() => setFormat('csv')}
                            className="border-blue-400 text-blue-600 focus:ring-blue-500"
                        />
                        <span>CSV</span>
                    </label>
                </div>

                <div className="flex justify-end gap-2.5 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={handleDownload}
                        className="app-btn-primary"
                    >
                        Unduh File &rarr;
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
