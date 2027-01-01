import ModalShell from './ModalShell';
import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function LetterActionModal({
    open,
    onClose,
    letter,
    initialMode = 'cancel',
}) {
    const [mode, setMode] = useState(initialMode);
    const form = useForm({ alasan: '' });

    useEffect(() => {
        if (open) {
            setMode(initialMode);
            form.reset();
            form.clearErrors();
        }
    }, [open, initialMode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!letter?.id) return;

        const targetRoute =
            mode === 'revise'
                ? route('persuratan.letters.request-revision', letter.id)
                : route('persuratan.letters.cancel', letter.id);

        form.post(targetRoute, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose?.();
            },
        });
    };

    const nomorLabel = letter?.nomor ?? 'surat ini';

    return (
        <ModalShell
            open={open}
            onClose={onClose}
            title="Minta Revisi / Batalkan Surat"
            maxWidth="max-w-lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Mode Toggle */}
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                    <button
                        type="button"
                        onClick={() => setMode('revise')}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            mode === 'revise'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Minta Revisi
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('cancel')}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            mode === 'cancel'
                                ? 'bg-white text-rose-700 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Batalkan Surat
                    </button>
                </div>

                {/* Red Warning Banner */}
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-700">
                    Jika surat dibatalkan, nomor{' '}
                    <span className="font-mono font-semibold">{nomorLabel}</span>{' '}
                    tetap tercatat di Buku Agenda sebagai Batal dan tidak dipakai
                    ulang. Jika diminta revisi, nomor tetap dipertahankan.
                </div>

                {/* Required Reason Textarea */}
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                        Catatan Alasan (Wajib diisi){' '}
                        <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                        rows={3}
                        required
                        value={form.data.alasan}
                        onChange={(e) => form.setData('alasan', e.target.value)}
                        placeholder="Tuliskan alasan revisi atau pembatalan surat..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    {form.errors.alasan && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                            {form.errors.alasan}
                        </p>
                    )}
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
                        type="submit"
                        disabled={form.processing}
                        className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
                    >
                        {form.processing ? 'Menyimpan...' : 'Konfirmasi & Simpan'}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}
