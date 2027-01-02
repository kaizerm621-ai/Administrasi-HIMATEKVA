import ModalShell from './ModalShell';
import { router } from '@inertiajs/react';
import { useState } from 'react';

export default function DeleteConfirmModal({
    open,
    onClose,
    target,
    title = 'Hapus Dokumen',
}) {
    const [processing, setProcessing] = useState(false);

    if (!open || !target) return null;

    const handleConfirm = () => {
        if (!target.delete_url || processing) return;
        setProcessing(true);
        router.delete(target.delete_url, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                onClose?.();
            },
        });
    };

    return (
        <ModalShell open={open} onClose={onClose} title={title} maxWidth="max-w-md">
            <div className="space-y-4">
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs leading-relaxed text-rose-800">
                    Tindakan ini akan menghapus data dokumen beserta berkas fisiknya dari
                    penyimpanan Google Drive dan mencatat aktivitas ini ke Log Audit.
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs">
                    <p className="font-bold text-slate-900">
                        {target.label || target.perihal || target.berkas || 'Dokumen'}
                    </p>
                    {target.sublabel && (
                        <p className="mt-0.5 text-slate-600">{target.sublabel}</p>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={processing}
                        className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
                    >
                        {processing ? 'Menghapus...' : 'Ya, Hapus Dokumen'}
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
