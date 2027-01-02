import ModalShell from './ModalShell';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

const JENIS_SURAT_OPTIONS = [
    { key: 'undangan', kode: 'A', label: 'Surat Undangan (A)' },
    { key: 'permohonan', kode: 'B', label: 'Surat Permohonan (B)' },
    { key: 'delegasi', kode: 'C', label: 'Surat Delegasi (C)' },
    { key: 'keterangan', kode: 'D', label: 'Surat Keterangan (D)' },
    { key: 'notulensi', kode: 'E', label: 'Notulensi Rapat (E)' },
];

const KODE_TO_JENIS = {
    A: 'undangan',
    B: 'permohonan',
    C: 'delegasi',
    D: 'keterangan',
    E: 'notulensi',
};

export default function AutoInvitationModal({
    open,
    onClose,
    defaultKode = 'A',
}) {
    const today = new Date().toISOString().slice(0, 10);
    const initialJenis = KODE_TO_JENIS[defaultKode] ?? 'undangan';

    const form = useForm({
        jenis_surat: initialJenis,
        singkatan_kegiatan: '',
        tanggal: today,
        lampiran: '-',
        // Undangan (A)
        nama_diundang: '',
        nama_kegiatan: '',
        hari_tanggal: '',
        pukul: '',
        tempat: '',
        nama_ketua_panitia: '',
        nim_ketua_panitia: '',
        nama_sekretaris_panitia: '',
        nim_sekretaris_panitia: '',
        // Permohonan (B)
        jenis_permohonan: '',
        tujuan_instansi: '',
        rincian_acara: '',
        // Delegasi (C)
        tujuan: '',
        dasar_delegasi: '',
        penyelenggara: '',
        delegasi: [{ nama: '', nim: '', angkatan: '' }],
        // Keterangan (D)
        nama_lengkap: '',
        nim: '',
        jabatan: '',
        periode: '2026/2027',
        keperluan: '',
        // Notulensi (E)
        judul_rapat: '',
        pimpinan_rapat: '',
        nim_pimpinan: '',
        jumlah_hadir: '',
        pembahasan: '',
        keputusan: '',
        nama_notulis: '',
        nim_notulis: '',
        // Pengurus Umum
        nama_ketua: '',
        nim_ketua: '',
        nama_sekretaris: '',
        nim_sekretaris: '',
    });

    useEffect(() => {
        if (open) {
            form.setData('jenis_surat', KODE_TO_JENIS[defaultKode] ?? 'undangan');
            form.clearErrors();
        }
    }, [open, defaultKode]);

    const addDelegasiRow = () => {
        form.setData('delegasi', [
            ...(form.data.delegasi ?? []),
            { nama: '', nim: '', angkatan: '' },
        ]);
    };

    const removeDelegasiRow = (idx) => {
        const next = (form.data.delegasi ?? []).filter((_, i) => i !== idx);
        form.setData('delegasi', next.length > 0 ? next : [{ nama: '', nim: '', angkatan: '' }]);
    };

    const updateDelegasiRow = (idx, field, value) => {
        const next = (form.data.delegasi ?? []).map((row, i) =>
            i === idx ? { ...row, [field]: value } : row,
        );
        form.setData('delegasi', next);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('persuratan.letters.invitation.store'), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose?.();
            },
        });
    };

    const inputClass = 'app-input-compact';
    const jenis = form.data.jenis_surat;

    return (
        <ModalShell
            open={open}
            onClose={onClose}
            title="Buat Surat Otomatis (.docx)"
            subtitle="Pilih jenis surat (A–E), isi data, dan file Word otomatis tersimpan ke Google Drive"
            maxWidth="max-w-3xl"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Pilihan Jenis Surat */}
                <div>
                    <span className="mb-1.5 block text-xs font-bold text-slate-800">
                        Jenis Surat &amp; Template *
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                        {JENIS_SURAT_OPTIONS.map((opt) => (
                            <button
                                key={opt.key}
                                type="button"
                                onClick={() => form.setData('jenis_surat', opt.key)}
                                className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                                    jenis === opt.key
                                        ? 'border-blue-500 bg-blue-50/80 text-blue-700'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <span className="block text-[11px] font-extrabold">{opt.kode}</span>
                                <span className="mt-0.5 block truncate">{opt.label.replace(/ \([A-E]\)/, '')}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Metadata Umum */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-slate-700">
                            Kode Kegiatan (Nomor)
                        </span>
                        <input
                            type="text"
                            value={form.data.singkatan_kegiatan}
                            onChange={(e) =>
                                form.setData('singkatan_kegiatan', e.target.value.toUpperCase())
                            }
                            placeholder="Contoh: PELANTIKAN"
                            className={inputClass}
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-slate-700">
                            Tanggal Surat *
                        </span>
                        <input
                            type="date"
                            required
                            value={form.data.tanggal}
                            onChange={(e) => form.setData('tanggal', e.target.value)}
                            className={inputClass}
                        />
                    </label>
                    {['undangan', 'permohonan', 'delegasi'].includes(jenis) && (
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                Lampiran
                            </span>
                            <input
                                type="text"
                                value={form.data.lampiran}
                                onChange={(e) => form.setData('lampiran', e.target.value)}
                                placeholder="-"
                                className={inputClass}
                            />
                        </label>
                    )}
                </div>

                {/* A. Surat Undangan */}
                {jenis === 'undangan' && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nama yang Diundang *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.nama_diundang}
                                    onChange={(e) => form.setData('nama_diundang', e.target.value)}
                                    placeholder="Bapak/Ibu Dekan FKIP Unsulbar"
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nama Kegiatan *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.nama_kegiatan}
                                    onChange={(e) => form.setData('nama_kegiatan', e.target.value)}
                                    placeholder="Pelantikan Pengurus HIMATEKVA"
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Hari / Tanggal *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.hari_tanggal}
                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                    placeholder="Sabtu, 16 Jan 2027"
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Pukul *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.pukul}
                                    onChange={(e) => form.setData('pukul', e.target.value)}
                                    placeholder="09.00 WITA – Selesai"
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Tempat *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.tempat}
                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                    placeholder="Aula Gedung B FKIP"
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nama Ketua Panitia
                                </span>
                                <input
                                    type="text"
                                    value={form.data.nama_ketua_panitia}
                                    onChange={(e) => form.setData('nama_ketua_panitia', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    NIM Ketua Panitia
                                </span>
                                <input
                                    type="text"
                                    value={form.data.nim_ketua_panitia}
                                    onChange={(e) => form.setData('nim_ketua_panitia', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nama Sekretaris Panitia
                                </span>
                                <input
                                    type="text"
                                    value={form.data.nama_sekretaris_panitia}
                                    onChange={(e) => form.setData('nama_sekretaris_panitia', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    NIM Sekretaris Panitia
                                </span>
                                <input
                                    type="text"
                                    value={form.data.nim_sekretaris_panitia}
                                    onChange={(e) => form.setData('nim_sekretaris_panitia', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>
                    </div>
                )}

                {/* B. Surat Permohonan */}
                {jenis === 'permohonan' && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Jenis Permohonan *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.jenis_permohonan}
                                    onChange={(e) => form.setData('jenis_permohonan', e.target.value)}
                                    placeholder="Peminjaman Aula / Dana / Pemateri"
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Tujuan Instansi *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.tujuan_instansi}
                                    onChange={(e) => form.setData('tujuan_instansi', e.target.value)}
                                    placeholder="Wakil Dekan II FKIP Unsulbar"
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                Rincian Acara *
                            </span>
                            <textarea
                                rows={2}
                                required
                                value={form.data.rincian_acara}
                                onChange={(e) => form.setData('rincian_acara', e.target.value)}
                                className={inputClass}
                            />
                        </label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Hari / Tanggal *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.hari_tanggal}
                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Tempat *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.tempat}
                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>
                    </div>
                )}

                {/* C. Surat Delegasi */}
                {jenis === 'delegasi' && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Tujuan *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.tujuan}
                                    onChange={(e) => form.setData('tujuan', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Penyelenggara *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.penyelenggara}
                                    onChange={(e) => form.setData('penyelenggara', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nama Kegiatan *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.nama_kegiatan}
                                    onChange={(e) => form.setData('nama_kegiatan', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Dasar Delegasi *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.dasar_delegasi}
                                    onChange={(e) => form.setData('dasar_delegasi', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Hari / Tanggal *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.hari_tanggal}
                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Tempat *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.tempat}
                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>

                        {/* Tabel Dinamis Delegasi */}
                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-800">
                                    Daftar Delegasi ({(form.data.delegasi ?? []).length} orang)
                                </span>
                                <button
                                    type="button"
                                    onClick={addDelegasiRow}
                                    className="rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                                >
                                    + Tambah Delegasi
                                </button>
                            </div>
                            {(form.data.delegasi ?? []).map((row, idx) => (
                                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                                    <input
                                        type="text"
                                        required
                                        placeholder="Nama Lengkap"
                                        value={row.nama}
                                        onChange={(e) => updateDelegasiRow(idx, 'nama', e.target.value)}
                                        className={`${inputClass} sm:col-span-5`}
                                    />
                                    <input
                                        type="text"
                                        required
                                        placeholder="NIM"
                                        value={row.nim}
                                        onChange={(e) => updateDelegasiRow(idx, 'nim', e.target.value)}
                                        className={`${inputClass} sm:col-span-4`}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Angkatan"
                                        value={row.angkatan}
                                        onChange={(e) => updateDelegasiRow(idx, 'angkatan', e.target.value)}
                                        className={`${inputClass} sm:col-span-2`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeDelegasiRow(idx)}
                                        className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 sm:col-span-1"
                                    >
                                        &times;
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* D. Surat Keterangan */}
                {jenis === 'keterangan' && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nama Lengkap *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.nama_lengkap}
                                    onChange={(e) => form.setData('nama_lengkap', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    NIM *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.nim}
                                    onChange={(e) => form.setData('nim', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Jabatan *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.jabatan}
                                    onChange={(e) => form.setData('jabatan', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Periode
                                </span>
                                <input
                                    type="text"
                                    value={form.data.periode}
                                    onChange={(e) => form.setData('periode', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                Keperluan *
                            </span>
                            <textarea
                                rows={2}
                                required
                                value={form.data.keperluan}
                                onChange={(e) => form.setData('keperluan', e.target.value)}
                                className={inputClass}
                            />
                        </label>
                    </div>
                )}

                {/* E. Notulensi Rapat */}
                {jenis === 'notulensi' && (
                    <div className="space-y-3">
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                Judul Rapat *
                            </span>
                            <input
                                type="text"
                                required
                                value={form.data.judul_rapat}
                                onChange={(e) => form.setData('judul_rapat', e.target.value)}
                                className={inputClass}
                            />
                        </label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Hari / Tanggal *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.hari_tanggal}
                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Pukul *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.pukul}
                                    onChange={(e) => form.setData('pukul', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Tempat *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.tempat}
                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Pimpinan Rapat *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.pimpinan_rapat}
                                    onChange={(e) => form.setData('pimpinan_rapat', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    NIM Pimpinan
                                </span>
                                <input
                                    type="text"
                                    value={form.data.nim_pimpinan}
                                    onChange={(e) => form.setData('nim_pimpinan', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Jumlah Hadir *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.jumlah_hadir}
                                    onChange={(e) => form.setData('jumlah_hadir', e.target.value)}
                                    placeholder="24 Orang"
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nama Notulis *
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={form.data.nama_notulis}
                                    onChange={(e) => form.setData('nama_notulis', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-slate-700">
                                    NIM Notulis
                                </span>
                                <input
                                    type="text"
                                    value={form.data.nim_notulis}
                                    onChange={(e) => form.setData('nim_notulis', e.target.value)}
                                    className={inputClass}
                                />
                            </label>
                        </div>
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                Pembahasan *
                            </span>
                            <textarea
                                rows={2}
                                required
                                value={form.data.pembahasan}
                                onChange={(e) => form.setData('pembahasan', e.target.value)}
                                className={inputClass}
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                Keputusan *
                            </span>
                            <textarea
                                rows={2}
                                required
                                value={form.data.keputusan}
                                onChange={(e) => form.setData('keputusan', e.target.value)}
                                className={inputClass}
                            />
                        </label>
                    </div>
                )}

                {/* Pengurus Harian (untuk A, B, C, D) */}
                {jenis !== 'notulensi' && (
                    <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:grid-cols-2">
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                Nama Ketua Umum
                            </span>
                            <input
                                type="text"
                                value={form.data.nama_ketua}
                                onChange={(e) => form.setData('nama_ketua', e.target.value)}
                                placeholder="Otomatis dari Ketua Umum aktif"
                                className={inputClass}
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">
                                NIM Ketua Umum
                            </span>
                            <input
                                type="text"
                                value={form.data.nim_ketua}
                                onChange={(e) => form.setData('nim_ketua', e.target.value)}
                                className={inputClass}
                            />
                        </label>
                        {jenis !== 'undangan' && (
                            <>
                                <label className="block">
                                    <span className="mb-1 block text-xs font-semibold text-slate-700">
                                        Nama Sekretaris Umum
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.nama_sekretaris}
                                        onChange={(e) => form.setData('nama_sekretaris', e.target.value)}
                                        placeholder="Otomatis dari Sek. Umum aktif"
                                        className={inputClass}
                                    />
                                </label>
                                <label className="block">
                                    <span className="mb-1 block text-xs font-semibold text-slate-700">
                                        NIM Sekretaris Umum
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.nim_sekretaris}
                                        onChange={(e) => form.setData('nim_sekretaris', e.target.value)}
                                        className={inputClass}
                                    />
                                </label>
                            </>
                        )}
                    </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={form.processing}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="app-btn-primary"
                    >
                        {form.processing ? 'Membuat DOCX...' : 'Generate DOCX & Simpan ke Drive ->'}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}
