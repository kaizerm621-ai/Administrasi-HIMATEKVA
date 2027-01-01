import ModalShell from './ModalShell';
import { router } from '@inertiajs/react';
import { useState } from 'react';

export default function ClosePeriodModal({
    open,
    onClose,
    activePeriodName = '2026/2027',
    checklist = {},
}) {
    const [processing, setProcessing] = useState(false);

    const handleConfirm = () => {
        if (!checklist?.can_close_period || processing) return;
        setProcessing(true);
        router.post(
            route('organisasi.period.close'),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    onClose?.();
                },
            },
        );
    };

    const openLetters = checklist?.open_letters_count ?? 0;
    const missingFiles = checklist?.missing_final_files_count ?? 0;
    const activeAdmins = checklist?.active_admin_count ?? 0;
    const minAdminMet = Boolean(checklist?.min_admin_met);

    return (
        <ModalShell
            open={open}
            onClose={onClose}
            title={`Serah Terima & Tutup Periode ${activePeriodName}`}
            maxWidth="max-w-lg"
        >
            <div className="space-y-4">
                {/* Red Warning Banner */}
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-700">
                    Setelah ditutup, seluruh data surat &amp; arsip periode{' '}
                    {activePeriodName} otomatis menjadi Hanya baca dan tidak dapat
                    diubah kembali.
                </div>

                {/* Real-time Checklist */}
                <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                    <div className="flex items-center gap-2.5">
                        <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                openLetters === 0 ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                        />
                        <span
                            className={
                                openLetters === 0
                                    ? 'font-medium text-emerald-700'
                                    : 'font-medium text-amber-700'
                            }
                        >
                            Surat terbuka belum selesai: {openLetters} surat
                            (wajib selesai/batal)
                        </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                missingFiles === 0
                                    ? 'bg-emerald-500'
                                    : 'bg-amber-500'
                            }`}
                        />
                        <span
                            className={
                                missingFiles === 0
                                    ? 'font-medium text-emerald-700'
                                    : 'font-medium text-amber-700'
                            }
                        >
                            Berkas final belum diunggah: {missingFiles} berkas
                        </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span
                            className={`font-bold ${
                                minAdminMet ? 'text-emerald-600' : 'text-amber-600'
                            }`}
                        >
                            {minAdminMet ? '✓' : '○'}
                        </span>
                        <span
                            className={
                                minAdminMet
                                    ? 'font-medium text-emerald-700'
                                    : 'font-medium text-amber-700'
                            }
                        >
                            Minimal 2 Admin aktif:{' '}
                            {minAdminMet ? 'Terpenuhi' : 'Belum Terpenuhi'} (
                            {activeAdmins}/2)
                        </span>
                    </div>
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
                        disabled={!checklist?.can_close_period || processing}
                        onClick={handleConfirm}
                        className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {processing
                            ? 'Memproses...'
                            : 'Ya, Tutup Periode (Hanya baca)'}
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
