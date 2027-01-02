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

    return (
        <ModalShell
            open={open}
            onClose={onClose}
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
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            const dropped = e.dataTransfer.files?.[0];
                            if (dropped) form.setData('berkas', dropped);
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition ${
                            isDragging
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-slate-50'
                        }`}
                    >
                        <span className="text-xs font-bold text-blue-700">
                            {form.data.berkas
                                ? form.data.berkas.name
                                : 'Unggah Berkas Dokumen (.PDF / .DOCX)'}
                        </span>
                        <span className="mt-1 text-xs text-slate-600">
                            Format .PDF/.DOCX maksimal 20 MB &bull; Langsung
                            berstatus Diarsipkan
                        </span>
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            required
                            className="hidden"
                            onChange={(e) =>
                                form.setData(
                                    'berkas',
                                    e.target.files?.[0] ?? null,
                                )
                            }
                        />
                    </label>
                    {form.errors.berkas && (
                        <p className="mt-1 text-xs text-rose-600">
                            {form.errors.berkas}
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
                        className="app-btn-primary"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan ke Arsip'}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}
