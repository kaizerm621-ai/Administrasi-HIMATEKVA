import ModalShell from './ModalShell';
import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function UploadFinalModal({ open, onClose, letter }) {
    const [isDragging, setIsDragging] = useState(false);
    const form = useForm({
        berkas: null,
        catatan: '',
        konfirmasi: false,
    });

    useEffect(() => {
        if (open) {
            form.reset();
            form.clearErrors();
        }
    }, [open]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!letter?.id) return;

        form.post(route('persuratan.letters.upload-final', letter.id), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                form.reset();
                onClose?.();
            },
        });
    };

    return (
        <ModalShell
            open={open}
            onClose={onClose}
            title="Unggah Berkas Final (PDF)"
            subtitle={
                letter
                    ? `${letter.nomor ?? 'Belum bernomor'} — ${letter.perihal}`
                    : ''
            }
            maxWidth="max-w-lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Dropzone */}
                <div>
                    <label
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            const dropped = e.dataTransfer.files?.[0];
                            if (dropped) form.setData('berkas', dropped);
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition ${
                            isDragging
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-slate-50'
                        }`}
                    >
                        <span className="text-xs font-bold text-slate-900">
                            {form.data.berkas
                                ? form.data.berkas.name
                                : 'Pilih PDF Hasil TTD (Basah/Elektronik) & Stempel'}
                        </span>
                        <span className="mt-1 text-xs text-slate-500">
                            Format .PDF maksimal 15 MB &bull; Status otomatis
                            berubah ke Diarsipkan
                        </span>
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={(e) =>
                                form.setData('berkas', e.target.files?.[0] ?? null)
                            }
                        />
                    </label>
                    {form.errors.berkas && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                            {form.errors.berkas}
                        </p>
                    )}
                </div>

                {/* Green Confirmation Checkbox */}
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-800">
                    <input
                        type="checkbox"
                        checked={form.data.konfirmasi}
                        onChange={(e) =>
                            form.setData('konfirmasi', e.target.checked)
                        }
                        className="mt-0.5 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>
                        Saya memastikan berkas PDF sudah ditandatangani &amp;
                        dibubuhi stempel resmi.
                    </span>
                </label>
                {form.errors.konfirmasi && (
                    <p className="-mt-2 text-xs font-medium text-rose-600">
                        {form.errors.konfirmasi}
                    </p>
                )}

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
                        className="app-btn-primary"
                    >
                        {form.processing
                            ? 'Mengunggah...'
                            : 'Unggah & Arsipkan →'}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}
