import ModalShell from './ModalShell';

const KLASIFIKASI_LABELS = {
    umum: 'Umum',
    unit: 'Unit',
    keuangan: 'Keuangan',
    terbatas: 'Terbatas',
};

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function formatSize(bytes) {
    if (!bytes && bytes !== 0) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentPreviewModal({ open, onClose, item }) {
    if (!item) return null;

    const klasifikasiLabel =
        KLASIFIKASI_LABELS[item.klasifikasi] ?? item.klasifikasi ?? 'Umum';
    const sizeText = formatSize(item.berkas_ukuran);
    const displayFileName = item.berkas || item.nomor || item.perihal;

    return (
        <ModalShell
            open={open}
            onClose={onClose}
            title="Pratinjau Dokumen Privat (Arsip Digital)"
            maxWidth="max-w-2xl"
        >
            <div className="space-y-4">
                {/* Viewer / Info Area */}
                <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 p-6 text-center">
                    <p className="break-all font-sans text-sm font-bold text-blue-700">
                        {displayFileName}
                    </p>
                    <p className="mt-2 text-xs font-medium text-slate-700">
                        Periode: {item.periode ?? '—'} &bull; Klasifikasi:{' '}
                        {klasifikasiLabel} &bull; {formatDate(item.tanggal)}
                        {sizeText ? ` (${sizeText})` : ''}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600">
                        Pratinjau PDF Privat (Hak akses diverifikasi &bull;
                        Tercatat otomatis di Log Audit)
                    </p>

                    {item.has_file && item.preview_url && (
                        <a
                            href={item.preview_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 app-btn-secondary"
                        >
                            Buka Pratinjau di Tab Baru &rarr;
                        </a>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        Tutup
                    </button>
                    {item.download_url && (
                        <a
                            href={item.download_url}
                            className="app-btn-primary"
                        >
                            Unduh Berkas (Tercatat di Log Audit)
                        </a>
                    )}
                </div>
            </div>
        </ModalShell>
    );
}
