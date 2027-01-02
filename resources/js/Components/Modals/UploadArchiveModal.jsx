import ModalShell from './ModalShell';
import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const JENIS_DOKUMEN_AKTIF = ['Proposal', 'LPJ', 'Notulensi', 'Lainnya'];
const KLASIFIKASI_OPTIONS = [
    { value: 'umum', label: 'Umum' },
    { value: 'unit', label: 'Unit' },
    { value: 'keuangan', label: 'Keuangan' },
    { value: 'terbatas', label: 'Terbatas' },
];

export default function UploadArchiveModal({
    open,
    onClose,
    periods = [],
    categories = [],
    defaultCategoryId = '',
    defaultArchiveType = 'organisasi',
}) {
    const activePeriod = periods.find((p) => p.status === 'aktif') ?? periods[0];
    const closedPeriod = periods.find((p) => p.status === 'tutup');
    const [archiveType, setArchiveType] = useState(defaultArchiveType);
    const [isDragging, setIsDragging] = useState(false);

    const form = useForm({
        period_id:
            defaultArchiveType === 'arsip_lama'
                ? (closedPeriod?.id ?? activePeriod?.id ?? '')
                : (activePeriod?.id ?? ''),
        category_id: defaultCategoryId ?? '',
        jenis_dokumen: defaultArchiveType === 'arsip_lama' ? 'Arsip Lama' : 'Proposal',
        judul: '',
        nomor_asli: '',
        klasifikasi: 'umum',
        berkas: null,
    });

    useEffect(() => {
        if (open) {
            const isLegacy = defaultArchiveType === 'arsip_lama';
            setArchiveType(isLegacy ? 'arsip_lama' : 'organisasi');
            form.setData({
                period_id: isLegacy
                    ? (closedPeriod?.id ?? activePeriod?.id ?? '')
                    : (activePeriod?.id ?? ''),
                category_id: defaultCategoryId ?? '',
                jenis_dokumen: isLegacy ? 'Arsip Lama' : 'Proposal',
                judul: '',
                nomor_asli: '',
                klasifikasi: 'umum',
                berkas: null,
            });
            form.clearErrors();
        }
    }, [open, defaultCategoryId, defaultArchiveType]);

    const handleTypeSwitch = (nextType) => {
        setArchiveType(nextType);
        if (nextType === 'arsip_lama') {
            const closedPeriod = periods.find((p) => p.status === 'tutup');
            form.setData((prev) => ({
                ...prev,
                jenis_dokumen: 'Arsip Lama',
                period_id: closedPeriod?.id ?? prev.period_id,
            }));
        } else {
            form.setData((prev) => ({
                ...prev,
                jenis_dokumen: 'Proposal',
                period_id: activePeriod?.id ?? prev.period_id,
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('arsip.store'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                form.reset();
                onClose?.();
            },
        });
    };

    const isProcessing = form.processing;
    const progressPct = Math.min(100, Math.max(0, Math.round(form.progress?.percentage ?? 0)));
    const isSavingPhase = isProcessing && progressPct >= 100;
    const statusLabel = isSavingPhase
        ? 'Menyimpan ke Arsip Digital...'
        : 'Mengunggah dokumen...';

    const handleSafeClose = () => {
        if (!isProcessing) {
            onClose?.();
        }
    };

    return (
        <ModalShell
            open={open}
            onClose={handleSafeClose}
            title="Unggah Dokumen ke Arsip Digital"
            maxWidth="max-w-xl"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Toggle Tipe Arsip */}
                <div>
                    <span className="mb-1.5 block text-xs font-bold text-slate-800">
                        Tipe Arsip
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('organisasi')}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                archiveType === 'organisasi'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-800'
                            }`}
                        >
                            Dokumen Organisasi (Periode Aktif)
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('arsip_lama')}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                archiveType === 'arsip_lama'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-800'
                            }`}
                        >
                            Arsip Lama
                        </button>
                    </div>
                </div>

                {/* Jenis Dokumen & Periode */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-800">
                            Jenis Dokumen
                        </label>
                        <select
                            value={form.data.jenis_dokumen}
                            onChange={(e) =>
                                form.setData('jenis_dokumen', e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            {archiveType === 'arsip_lama' ? (
                                <option value="Arsip Lama">Arsip Lama</option>
                            ) : (
                                JENIS_DOKUMEN_AKTIF.map((jenis) => (
                                    <option key={jenis} value={jenis}>
                                        {jenis}
                                    </option>
                                ))
                            )}
                        </select>
                        {form.errors.jenis_dokumen && (
                            <p className="mt-1 text-xs text-rose-600">
                                {form.errors.jenis_dokumen}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-800">
                            Periode
                        </label>
                        <select
                            value={form.data.period_id}
                            onChange={(e) =>
                                form.setData('period_id', e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            {periods.map((period) => (
                                <option key={period.id} value={period.id}>
                                    {period.nama} (
                                    {period.status === 'aktif'
                                        ? 'Aktif'
                                        : 'Ditutup'}
                                    )
                                </option>
                            ))}
                        </select>
                        {form.errors.period_id && (
                            <p className="mt-1 text-xs text-rose-600">
                                {form.errors.period_id}
                            </p>
                        )}
                    </div>
                </div>

                {/* Judul / Perihal Dokumen */}
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                        Judul / Perihal Dokumen
                    </label>
                    <input
                        type="text"
                        required
                        value={form.data.judul}
                        onChange={(e) => form.setData('judul', e.target.value)}
                        placeholder="Contoh: Proposal Seminar Nasional Pendidikan Teknologi Vokasi 2026"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    {form.errors.judul && (
                        <p className="mt-1 text-xs text-rose-600">
                            {form.errors.judul}
                        </p>
                    )}
                </div>

                {/* Nomor Asli & Klasifikasi Akses */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-800">
                            Nomor Asli (Opsional)
                        </label>
                        <input
                            type="text"
                            value={form.data.nomor_asli}
                            onChange={(e) =>
                                form.setData('nomor_asli', e.target.value)
                            }
                            placeholder="Contoh: B.018/SEMINAR/HIMATEKVA/..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-800">
                            Klasifikasi Akses
                        </label>
                        <select
                            value={form.data.klasifikasi}
                            onChange={(e) =>
                                form.setData('klasifikasi', e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            {KLASIFIKASI_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Dropzone */}
                <div>
                    <label
                        onDragOver={(e) => {
                            e.preventDefault();
                            if (!isProcessing) setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            if (isProcessing) return;
                            const dropped = e.dataTransfer.files?.[0];
                            if (dropped) form.setData('berkas', dropped);
                        }}
                        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-all duration-150 ${
                            isProcessing
                                ? 'cursor-not-allowed border-slate-200 bg-slate-100/80 opacity-65'
                                : isDragging
                                    ? 'cursor-pointer border-[#3B82F6] bg-blue-50/70 ring-4 ring-blue-500/10'
                                    : 'cursor-pointer border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-slate-50'
                        }`}
                    >
                        <div
                            className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                                isDragging
                                    ? 'bg-[#3B82F6] text-white'
                                    : 'bg-blue-50 text-[#2563EB]'
                            }`}
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                        </div>
                        <span className="text-xs font-bold text-slate-800">
                            {isDragging
                                ? 'Lepaskan file untuk mengunggah'
                                : 'Seret & lepas berkas di sini, atau klik untuk memilih'}
                        </span>
                        <span className="mt-1 text-xs text-slate-500">
                            Format .PDF / .DOCX maksimal 20 MB &bull; Langsung berstatus Diarsipkan
                        </span>
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.zip,.rar,.txt"
                            required={!form.data.berkas}
                            disabled={isProcessing}
                            className="hidden"
                            onChange={(e) =>
                                form.setData(
                                    'berkas',
                                    e.target.files?.[0] ?? null,
                                )
                            }
                        />
                    </label>

                    {form.data.berkas && (
                        <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/50 px-3.5 py-2.5">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-slate-900">
                                        {form.data.berkas.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500 tabular-nums">
                                        {form.data.berkas.size < 1024 * 1024
                                            ? `${(form.data.berkas.size / 1024).toFixed(1)} KB`
                                            : `${(form.data.berkas.size / (1024 * 1024)).toFixed(2)} MB`}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() => form.setData('berkas', null)}
                                className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Hapus
                            </button>
                        </div>
                    )}

                    {form.errors.berkas && (
                        <p className="mt-1 text-xs text-rose-600">
                            {form.errors.berkas}
                        </p>
                    )}
                </div>

                {/* Real-Time Upload Progress */}
                {isProcessing && (
                    <div
                        className="rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-3 transition-opacity duration-150"
                        aria-live="polite"
                    >
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-slate-700">
                                {statusLabel}
                            </span>
                            <span className="font-semibold tabular-nums text-[#2563EB]">
                                {progressPct}%
                            </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                            <div
                                className={`h-full rounded-full bg-[#3B82F6] transition-all duration-150 ease-out ${
                                    isSavingPhase ? 'animate-pulse' : ''
                                }`}
                                style={{
                                    width: `${isSavingPhase ? 100 : Math.max(progressPct, 6)}%`,
                                }}
                            />
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-2.5 pt-1">
                    <button
                        type="button"
                        disabled={isProcessing}
                        onClick={handleSafeClose}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition duration-150 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isProcessing}
                        className="app-btn-primary inline-flex items-center justify-center gap-2 transition duration-150 disabled:cursor-not-allowed disabled:opacity-75"
                    >
                        {isProcessing ? (
                            <>
                                <svg
                                    className="h-3.5 w-3.5 animate-spin text-white"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                    />
                                    <path
                                        className="opacity-90"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                                    />
                                </svg>
                                <span>{statusLabel}</span>
                            </>
                        ) : (
                            <span>Simpan ke Arsip</span>
                        )}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}
