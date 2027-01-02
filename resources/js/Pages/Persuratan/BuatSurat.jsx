import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const LETTER_TYPES = [
    {
        key: 'undangan',
        kode: 'A',
        group: 'surat_keluar',
        title: 'Surat Undangan',
        subtitle: 'Undangan resmi kegiatan',
        ttdMode: 'Panitia Pelaksana + Ketua Umum',
        defaultKeg: 'UNDANGAN',
        iconPath: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
    },
    {
        key: 'permohonan',
        kode: 'B',
        group: 'surat_keluar',
        title: 'Surat Permohonan',
        subtitle: 'Peminjaman, dana & kerja sama',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'PERMOHONAN',
        iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    },
    {
        key: 'peminjaman',
        kode: 'B',
        group: 'surat_keluar',
        title: 'Surat Peminjaman',
        subtitle: 'Peminjaman alat & ruangan',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'PINJAM',
        iconPath: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
    },
    {
        key: 'terima_kasih',
        kode: 'B',
        group: 'surat_keluar',
        title: 'Ucapan Terima Kasih',
        subtitle: 'Apresiasi dukungan kegiatan',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'TRM',
        iconPath: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
    },
    {
        key: 'keputusan',
        kode: 'E',
        group: 'keputusan_tugas',
        title: 'Surat Keputusan',
        subtitle: 'SK kepengurusan & panitia',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'SK',
        iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    },
    {
        key: 'delegasi',
        kode: 'C',
        group: 'keputusan_tugas',
        title: 'Surat Delegasi',
        subtitle: 'Tugas & utusan peserta',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'DELEGASI',
        iconPath: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
    },
    {
        key: 'mandat',
        kode: 'C',
        group: 'keputusan_tugas',
        title: 'Surat Mandat',
        subtitle: 'Mandat perwakilan resmi',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'MANDAT',
        iconPath: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z',
    },
    {
        key: 'tugas',
        kode: 'C',
        group: 'keputusan_tugas',
        title: 'Surat Tugas',
        subtitle: 'Penugasan pengurus/anggota',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'TUGAS',
        iconPath: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    },
    {
        key: 'keterangan',
        kode: 'D',
        group: 'lainnya',
        title: 'Surat Keterangan',
        subtitle: 'Keterangan aktif pengurus',
        ttdMode: 'Ketua Umum & Sekretaris Umum',
        defaultKeg: 'KET',
        iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
    },
    {
        key: 'notulensi',
        kode: 'E',
        group: 'lainnya',
        title: 'Notulensi Rapat',
        subtitle: 'Berita acara & keputusan rapat',
        ttdMode: 'Pimpinan Rapat & Notulis',
        defaultKeg: 'RAPAT',
        iconPath: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
    },
];

const KODE_TO_KEY = {
    A: 'undangan',
    B: 'permohonan',
    C: 'delegasi',
    D: 'keterangan',
    E: 'notulensi',
};

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function formatDateID(value) {
    if (!value) return '—';
    const d = new Date(`${value}T00:00:00`);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function BuatSurat({
    defaultKode = 'A',
    activePeriodName = '2026/2027',
    driveFolderPath = '2026_2027/Surat_Keluar',
    nextNumbers = {},
    defaultSigners = {},
}) {
    const { flash } = usePage().props;
    const [generated, setGenerated] = useState(flash?.generated_letter ?? null);
    const today = new Date().toISOString().slice(0, 10);

    const form = useForm({
        jenis_surat: KODE_TO_KEY[defaultKode] ?? 'undangan',
        kode_klasifikasi: ['A', 'B', 'C', 'D', 'E'].includes(defaultKode) ? defaultKode : 'A',
        singkatan_kegiatan: '',
        tanggal: today,
        lampiran: '-',
        // A - Undangan
        nama_diundang: '',
        nama_kegiatan: '',
        hari_tanggal: '',
        pukul: '',
        tempat: '',
        nama_ketua_panitia: '',
        nim_ketua_panitia: '',
        nama_sekretaris_panitia: '',
        nim_sekretaris_panitia: '',
        // B - Permohonan
        jenis_permohonan: '',
        tujuan_instansi: '',
        rincian_acara: '',
        // C - Delegasi
        tujuan: '',
        dasar_delegasi: '',
        penyelenggara: '',
        delegasi: [{ nama: '', nim: '', angkatan: '' }],
        // D - Keterangan
        nama_lengkap: '',
        nim: '',
        jabatan: '',
        periode: activePeriodName,
        keperluan: '',
        // Keputusan (SK)
        tentang: '',
        menimbang: '',
        mengingat: '',
        memperhatikan: '',
        keputusan_pertama: '',
        keputusan_kedua: '',
        keputusan_ketiga: '',
        judul_lampiran: '',
        anggota: [{ nama_anggota: '', nim_anggota: '', jabatan_anggota: '' }],
        // Mandat
        penerima_mandat: [{ nama_penerima: '', jabatan_mandat: '' }],
        // Peminjaman
        jenis_peminjaman: '',
        barang_pinjaman: [{ nama_barang: '', jumlah: '', keterangan: '' }],
        // Tugas
        petugas: [{ nama_petugas: '', nim_petugas: '', jabatan_petugas: '' }],
        // Ucapan Terima Kasih
        nama_penerima: '',
        bentuk_dukungan: '',
        // E - Notulensi
        judul_rapat: '',
        pimpinan_rapat: '',
        nim_pimpinan: '',
        jumlah_hadir: '',
        pembahasan: '',
        keputusan: '',
        nama_notulis: '',
        nim_notulis: '',
        // Pengurus Harian
        nama_ketua: defaultSigners.ketua_umum ?? '',
        nim_ketua: '',
        nama_sekretaris: defaultSigners.sekretaris_umum ?? '',
        nim_sekretaris: '',
    });

    useEffect(() => {
        if (flash?.generated_letter) {
            setGenerated(flash.generated_letter);
        }
    }, [flash?.generated_letter]);

    const activeType = useMemo(
        () => LETTER_TYPES.find((t) => t.key === form.data.jenis_surat) ?? LETTER_TYPES[0],
        [form.data.jenis_surat],
    );

    const activeKode = ['A', 'B', 'C', 'D', 'E'].includes(form.data.kode_klasifikasi)
        ? form.data.kode_klasifikasi
        : activeType.kode;

    const liveNumberPreview = useMemo(() => {
        const urut = nextNumbers[activeKode] ?? '001';
        const kegClean = (form.data.singkatan_kegiatan || activeType.defaultKeg)
            .toUpperCase()
            .replace(/\s+/g, '-')
            .replace(/[^A-Z0-9-]/g, '') || activeType.defaultKeg;
        const d = new Date(`${form.data.tanggal || today}T00:00:00`);
        const bln = Number.isNaN(d.getTime()) ? 'I' : ROMAN_MONTHS[d.getMonth()] ?? 'I';
        const thn = Number.isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
        return `${activeKode}.${urut}/${kegClean}/HIMATEKVA/FKIP-UNSULBAR/${bln}/${thn}`;
    }, [activeKode, activeType.defaultKeg, form.data.singkatan_kegiatan, form.data.tanggal, nextNumbers, today]);

    const summaryTarget = useMemo(() => {
        switch (form.data.jenis_surat) {
            case 'undangan':
                return form.data.nama_diundang || form.data.nama_kegiatan || 'Belum diisi';
            case 'permohonan':
                return form.data.tujuan_instansi || form.data.jenis_permohonan || 'Belum diisi';
            case 'delegasi':
                return form.data.tujuan || form.data.nama_kegiatan || 'Belum diisi';
            case 'keterangan':
                return form.data.nama_lengkap || 'Belum diisi';
            case 'keputusan':
                return form.data.tentang || 'Belum diisi';
            case 'mandat':
            case 'tugas':
                return form.data.nama_kegiatan || 'Belum diisi';
            case 'peminjaman':
                return form.data.tujuan || form.data.jenis_peminjaman || 'Belum diisi';
            case 'terima_kasih':
                return form.data.nama_penerima || 'Belum diisi';
            case 'notulensi':
                return form.data.judul_rapat || 'Belum diisi';
            default:
                return '—';
        }
    }, [form.data]);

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

    const updateArrayRow = (fieldName, idx, subField, value) => {
        const next = (form.data[fieldName] ?? []).map((row, i) =>
            i === idx ? { ...row, [subField]: value } : row,
        );
        form.setData(fieldName, next);
    };

    const addArrayRow = (fieldName, emptyRow) => {
        form.setData(fieldName, [...(form.data[fieldName] ?? []), emptyRow]);
    };

    const removeArrayRow = (fieldName, idx, emptyRow) => {
        const next = (form.data[fieldName] ?? []).filter((_, i) => i !== idx);
        form.setData(fieldName, next.length > 0 ? next : [emptyRow]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('persuratan.letters.invitation.store'), {
            preserveScroll: true,
        });
    };

    const handleResetForNew = () => {
        setGenerated(null);
        form.reset();
        form.setData({
            jenis_surat: activeType.key,
            kode_klasifikasi: activeType.kode,
            tanggal: today,
            lampiran: '-',
            periode: activePeriodName,
            delegasi: [{ nama: '', nim: '', angkatan: '' }],
            nama_ketua: defaultSigners.ketua_umum ?? '',
            nama_sekretaris: defaultSigners.sekretaris_umum ?? '',
        });
    };

    const jenis = form.data.jenis_surat;

    return (
        <AuthenticatedLayout>
            <Head title="Buat Surat Otomatis (.docx) - Persuratan" />

            {/* Breadcrumb & Back */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <Link
                    href={route('persuratan.index')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                    <span>&larr;</span>
                    <span>Kembali</span>
                </Link>
                <span>/</span>
                <Link href={route('persuratan.index')} className="hover:text-slate-700">
                    Persuratan
                </Link>
                <span>/</span>
                <Link href={route('persuratan.folder', activeKode)} className="hover:text-slate-700">
                    Surat Keluar
                </Link>
                <span>/</span>
                <span className="font-semibold text-slate-800">Buat Surat Otomatis</span>
            </div>

            {/* Header */}
            <div className="app-page-header">
                <div>
                    <h1 className="app-page-title">Buat Surat Otomatis (.docx)</h1>
                    <p className="app-page-subtitle">
                        Hasilkan draf Word resmi HIMATEKVA dengan penomoran otomatis dan penyimpanan langsung ke Google Drive &bull; Periode {activePeriodName}
                    </p>
                </div>
            </div>

            {/* Success State */}
            {generated ? (
                <div className="app-card p-6 sm:p-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
                            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="mt-4 text-xl font-bold text-slate-900">
                            Surat Berhasil Dibuat &amp; Disimpan!
                        </h2>
                        <p className="mt-1.5 text-sm text-slate-600">
                            Dokumen Word (.docx) telah disimpan ke Google Drive, dicatat di Surat Keluar, Arsip Digital, dan Log Audit.
                        </p>

                        <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-left">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Nomor Surat Terbit
                            </p>
                            <p className="mt-1 font-mono text-sm font-bold text-blue-700">
                                {generated.nomor}
                            </p>
                            <p className="mt-2 text-xs font-semibold text-slate-800">
                                {generated.perihal}
                            </p>
                            {generated.berkas && (
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Berkas: {generated.berkas}
                                </p>
                            )}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                            {generated.download_url && (
                                <a
                                    href={generated.download_url}
                                    className="app-btn-primary"
                                >
                                    Unduh (.docx)
                                </a>
                            )}
                            {generated.archive_url && (
                                <Link
                                    href={generated.archive_url}
                                    className="app-btn-secondary"
                                >
                                    Lihat di Arsip Digital
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={handleResetForNew}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Buat Surat Lain
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {/* Top: Clean Section Header + Responsive Template Grid */}
                    <div className="space-y-4">
                        <div>
                            <h2 className="text-base font-bold tracking-tight text-slate-900">
                                Pilih Jenis Surat
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Pilih template surat resmi yang ingin Anda buat.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4">
                            {LETTER_TYPES.map((type) => {
                                const isSelected = jenis === type.key;
                                return (
                                    <button
                                        key={type.key}
                                        type="button"
                                        onClick={() => form.setData('jenis_surat', type.key)}
                                        className={`group flex flex-col justify-between rounded-xl border p-4 text-left motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 hover:shadow-md motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer ${
                                            isSelected
                                                ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]/20 shadow-sm'
                                                : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`inline-flex h-8 w-8 items-center justify-center rounded-[10px] border transition-colors ${
                                                    isSelected
                                                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                                                        : 'border-slate-200/80 bg-slate-50 text-slate-600 group-hover:bg-slate-100'
                                                }`}
                                            >
                                                <svg
                                                    className="h-4 w-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth={1.8}
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" d={type.iconPath} />
                                                </svg>
                                            </span>
                                            {isSelected && (
                                                <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                                            )}
                                        </div>
                                        <div className="mt-3">
                                            <p className={`text-xs font-bold ${isSelected ? 'text-[#1D4ED8]' : 'text-slate-900'}`}>
                                                {type.title}
                                            </p>
                                            <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">
                                                {type.subtitle}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 2-Column Layout */}
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Left Column (65%) */}
                        <div className="min-w-0 space-y-5 lg:col-span-8">
                            {/* Section 1: Informasi Nomor & Metadata */}
                            <div className="app-card p-6">
                                <h2 className="text-sm font-bold text-slate-900">
                                    1. Informasi Nomor &amp; Metadata
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Menentukan kode kegiatan pada nomor surat resmi dan tanggal terbit.
                                </p>

                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                            Kode Klasifikasi *
                                        </span>
                                        <select
                                            value={form.data.kode_klasifikasi}
                                            onChange={(e) => form.setData('kode_klasifikasi', e.target.value)}
                                            className="app-input-compact font-semibold"
                                        >
                                            <option value="A">A — Surat Internal</option>
                                            <option value="B">B — Surat Eksternal</option>
                                            <option value="C">C — Surat Tugas / Mandat</option>
                                            <option value="D">D — Sertifikat / Keterangan</option>
                                            <option value="E">E — Surat Keputusan / Notulensi</option>
                                        </select>
                                    </label>
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                            Singkatan Kegiatan
                                        </span>
                                        <input
                                            type="text"
                                            value={form.data.singkatan_kegiatan}
                                            onChange={(e) =>
                                                form.setData('singkatan_kegiatan', e.target.value.toUpperCase())
                                            }
                                            placeholder={`Contoh: ${activeType.defaultKeg}`}
                                            className="app-input-compact"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                            Tanggal Surat *
                                        </span>
                                        <input
                                            type="date"
                                            required
                                            value={form.data.tanggal}
                                            onChange={(e) => form.setData('tanggal', e.target.value)}
                                            className="app-input-compact"
                                        />
                                    </label>
                                    {['undangan', 'permohonan', 'delegasi', 'peminjaman', 'terima_kasih'].includes(jenis) && (
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Lampiran
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.lampiran}
                                                onChange={(e) => form.setData('lampiran', e.target.value)}
                                                placeholder="-"
                                                className="app-input-compact"
                                            />
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Section 2: Detail Surat */}
                            <div className="app-card p-6">
                                <h2 className="text-sm font-bold text-slate-900">
                                    2. Detail {activeType.title}
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Isian otomatis disesuaikan dengan template {activeType.title}.
                                </p>

                                {jenis === 'undangan' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Nama / Pihak yang Diundang *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.nama_diundang}
                                                    onChange={(e) => form.setData('nama_diundang', e.target.value)}
                                                    placeholder="Bapak/Ibu Dekan FKIP Unsulbar"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Nama Kegiatan *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.nama_kegiatan}
                                                    onChange={(e) => form.setData('nama_kegiatan', e.target.value)}
                                                    placeholder="Pelantikan Pengurus HIMATEKVA"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Hari / Tanggal Acara *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.hari_tanggal}
                                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                                    placeholder="Sabtu, 16 Januari 2027"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Pukul *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.pukul}
                                                    onChange={(e) => form.setData('pukul', e.target.value)}
                                                    placeholder="09.00 WITA – Selesai"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Tempat *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.tempat}
                                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                                    placeholder="Aula Gedung B FKIP Unsulbar"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                )}

                                {jenis === 'permohonan' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Jenis Permohonan *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.jenis_permohonan}
                                                    onChange={(e) => form.setData('jenis_permohonan', e.target.value)}
                                                    placeholder="Peminjaman Aula / Permohonan Dana"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Tujuan Instansi *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.tujuan_instansi}
                                                    onChange={(e) => form.setData('tujuan_instansi', e.target.value)}
                                                    placeholder="Wakil Dekan II FKIP Unsulbar"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Rincian Acara / Keperluan *
                                            </span>
                                            <textarea
                                                rows={3}
                                                required
                                                value={form.data.rincian_acara}
                                                onChange={(e) => form.setData('rincian_acara', e.target.value)}
                                                placeholder="Tuliskan rincian acara atau tujuan permohonan..."
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Hari / Tanggal *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.hari_tanggal}
                                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Tempat *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.tempat}
                                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                )}

                                {jenis === 'delegasi' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Tujuan Surat *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.tujuan}
                                                    onChange={(e) => form.setData('tujuan', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Penyelenggara *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.penyelenggara}
                                                    onChange={(e) => form.setData('penyelenggara', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Nama Kegiatan *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.nama_kegiatan}
                                                    onChange={(e) => form.setData('nama_kegiatan', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Dasar Delegasi *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.dasar_delegasi}
                                                    onChange={(e) => form.setData('dasar_delegasi', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Hari / Tanggal *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.hari_tanggal}
                                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Tempat *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.tempat}
                                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>

                                        {/* Tabel Dinamis Delegasi */}
                                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-xs font-bold text-slate-800">
                                                    Daftar Peserta Delegasi ({(form.data.delegasi ?? []).length} orang)
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={addDelegasiRow}
                                                    className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                                                >
                                                    + Tambah Delegasi
                                                </button>
                                            </div>
                                            {(form.data.delegasi ?? []).map((row, idx) => (
                                                <div key={idx} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                                                    <span className="hidden text-center font-sans text-xs font-bold tabular-nums text-slate-500 sm:col-span-1 sm:block">
                                                        {idx + 1}.
                                                    </span>
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="Nama Lengkap"
                                                        value={row.nama}
                                                        onChange={(e) => updateDelegasiRow(idx, 'nama', e.target.value)}
                                                        className="app-input-compact sm:col-span-5"
                                                    />
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="NIM"
                                                        value={row.nim}
                                                        onChange={(e) => updateDelegasiRow(idx, 'nim', e.target.value)}
                                                        className="app-input-compact sm:col-span-3"
                                                    />
                                                    <input
                                                        type="text"
                                                        placeholder="Angkatan"
                                                        value={row.angkatan}
                                                        onChange={(e) => updateDelegasiRow(idx, 'angkatan', e.target.value)}
                                                        className="app-input-compact sm:col-span-2"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeDelegasiRow(idx)}
                                                        title="Hapus baris"
                                                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 sm:col-span-1"
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {jenis === 'keterangan' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Nama Lengkap *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.nama_lengkap}
                                                    onChange={(e) => form.setData('nama_lengkap', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    NIM *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.nim}
                                                    onChange={(e) => form.setData('nim', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Jabatan *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.jabatan}
                                                    onChange={(e) => form.setData('jabatan', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Periode Kepengurusan
                                                </span>
                                                <input
                                                    type="text"
                                                    value={form.data.periode}
                                                    onChange={(e) => form.setData('periode', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Keperluan Surat *
                                            </span>
                                            <textarea
                                                rows={3}
                                                required
                                                value={form.data.keperluan}
                                                onChange={(e) => form.setData('keperluan', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                    </div>
                                )}

                                {jenis === 'keputusan' && (
                                    <div className="mt-4 space-y-4">
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Tentang *</span>
                                            <input type="text" required value={form.data.tentang} onChange={(e) => form.setData('tentang', e.target.value)} placeholder="Susunan Kepanitiaan ..." className="app-input-compact" />
                                        </label>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Menimbang *</span>
                                                <textarea rows={3} required value={form.data.menimbang} onChange={(e) => form.setData('menimbang', e.target.value)} className="app-input-compact" />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Mengingat *</span>
                                                <textarea rows={3} required value={form.data.mengingat} onChange={(e) => form.setData('mengingat', e.target.value)} className="app-input-compact" />
                                            </label>
                                        </div>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Memperhatikan</span>
                                            <textarea rows={2} value={form.data.memperhatikan} onChange={(e) => form.setData('memperhatikan', e.target.value)} className="app-input-compact" />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Keputusan Pertama (KESATU) *</span>
                                            <textarea rows={2} required value={form.data.keputusan_pertama} onChange={(e) => form.setData('keputusan_pertama', e.target.value)} className="app-input-compact" />
                                        </label>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Keputusan Kedua (KEDUA)</span>
                                                <textarea rows={2} value={form.data.keputusan_kedua} onChange={(e) => form.setData('keputusan_kedua', e.target.value)} className="app-input-compact" />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Keputusan Ketiga (KETIGA)</span>
                                                <textarea rows={2} value={form.data.keputusan_ketiga} onChange={(e) => form.setData('keputusan_ketiga', e.target.value)} className="app-input-compact" />
                                            </label>
                                        </div>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Judul Lampiran SK</span>
                                            <input type="text" value={form.data.judul_lampiran} onChange={(e) => form.setData('judul_lampiran', e.target.value)} placeholder="Susunan Pengurus / Panitia" className="app-input-compact" />
                                        </label>
                                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-slate-800">Lampiran Anggota SK ({(form.data.anggota ?? []).length})</span>
                                                <button type="button" onClick={() => addArrayRow('anggota', { nama_anggota: '', nim_anggota: '', jabatan_anggota: '' })} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50">+ Tambah Anggota</button>
                                            </div>
                                            {(form.data.anggota ?? []).map((row, idx) => (
                                                <div key={idx} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                                                    <span className="hidden text-center text-xs font-bold text-slate-500 sm:col-span-1 sm:block">{idx + 1}.</span>
                                                    <input type="text" required placeholder="Nama Anggota" value={row.nama_anggota} onChange={(e) => updateArrayRow('anggota', idx, 'nama_anggota', e.target.value)} className="app-input-compact sm:col-span-4" />
                                                    <input type="text" placeholder="NIM" value={row.nim_anggota} onChange={(e) => updateArrayRow('anggota', idx, 'nim_anggota', e.target.value)} className="app-input-compact sm:col-span-3" />
                                                    <input type="text" required placeholder="Jabatan" value={row.jabatan_anggota} onChange={(e) => updateArrayRow('anggota', idx, 'jabatan_anggota', e.target.value)} className="app-input-compact sm:col-span-3" />
                                                    <button type="button" onClick={() => removeArrayRow('anggota', idx, { nama_anggota: '', nim_anggota: '', jabatan_anggota: '' })} className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 sm:col-span-1">&times;</button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {jenis === 'mandat' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Nama Kegiatan *</span><input type="text" required value={form.data.nama_kegiatan} onChange={(e) => form.setData('nama_kegiatan', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Penyelenggara *</span><input type="text" required value={form.data.penyelenggara} onChange={(e) => form.setData('penyelenggara', e.target.value)} className="app-input-compact" /></label>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Hari / Tanggal *</span><input type="text" required value={form.data.hari_tanggal} onChange={(e) => form.setData('hari_tanggal', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Pukul *</span><input type="text" required value={form.data.pukul} onChange={(e) => form.setData('pukul', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Tempat *</span><input type="text" required value={form.data.tempat} onChange={(e) => form.setData('tempat', e.target.value)} className="app-input-compact" /></label>
                                        </div>
                                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-slate-800">Penerima Mandat ({(form.data.penerima_mandat ?? []).length})</span>
                                                <button type="button" onClick={() => addArrayRow('penerima_mandat', { nama_penerima: '', jabatan_mandat: '' })} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50">+ Tambah Penerima</button>
                                            </div>
                                            {(form.data.penerima_mandat ?? []).map((row, idx) => (
                                                <div key={idx} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                                                    <span className="hidden text-center text-xs font-bold text-slate-500 sm:col-span-1 sm:block">{idx + 1}.</span>
                                                    <input type="text" required placeholder="Nama Penerima Mandat" value={row.nama_penerima} onChange={(e) => updateArrayRow('penerima_mandat', idx, 'nama_penerima', e.target.value)} className="app-input-compact sm:col-span-5" />
                                                    <input type="text" required placeholder="Jabatan / Peran Mandat" value={row.jabatan_mandat} onChange={(e) => updateArrayRow('penerima_mandat', idx, 'jabatan_mandat', e.target.value)} className="app-input-compact sm:col-span-5" />
                                                    <button type="button" onClick={() => removeArrayRow('penerima_mandat', idx, { nama_penerima: '', jabatan_mandat: '' })} className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 sm:col-span-1">&times;</button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {jenis === 'peminjaman' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Jenis Peminjaman *</span><input type="text" required value={form.data.jenis_peminjaman} onChange={(e) => form.setData('jenis_peminjaman', e.target.value)} placeholder="Peminjaman Ruangan / Perlengkapan" className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Tujuan Peminjaman *</span><input type="text" required value={form.data.tujuan} onChange={(e) => form.setData('tujuan', e.target.value)} placeholder="Bagian Umum FKIP Unsulbar" className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Nama Kegiatan *</span><input type="text" required value={form.data.nama_kegiatan} onChange={(e) => form.setData('nama_kegiatan', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Penyelenggara *</span><input type="text" required value={form.data.penyelenggara} onChange={(e) => form.setData('penyelenggara', e.target.value)} className="app-input-compact" /></label>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Hari / Tanggal *</span><input type="text" required value={form.data.hari_tanggal} onChange={(e) => form.setData('hari_tanggal', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Pukul *</span><input type="text" required value={form.data.pukul} onChange={(e) => form.setData('pukul', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Tempat *</span><input type="text" required value={form.data.tempat} onChange={(e) => form.setData('tempat', e.target.value)} className="app-input-compact" /></label>
                                        </div>
                                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-slate-800">Daftar Barang / Ruangan ({(form.data.barang_pinjaman ?? []).length})</span>
                                                <button type="button" onClick={() => addArrayRow('barang_pinjaman', { nama_barang: '', jumlah: '', keterangan: '' })} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50">+ Tambah Barang</button>
                                            </div>
                                            {(form.data.barang_pinjaman ?? []).map((row, idx) => (
                                                <div key={idx} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                                                    <span className="hidden text-center text-xs font-bold text-slate-500 sm:col-span-1 sm:block">{idx + 1}.</span>
                                                    <input type="text" required placeholder="Nama Barang / Ruang" value={row.nama_barang} onChange={(e) => updateArrayRow('barang_pinjaman', idx, 'nama_barang', e.target.value)} className="app-input-compact sm:col-span-4" />
                                                    <input type="text" required placeholder="Jumlah" value={row.jumlah} onChange={(e) => updateArrayRow('barang_pinjaman', idx, 'jumlah', e.target.value)} className="app-input-compact sm:col-span-2" />
                                                    <input type="text" placeholder="Keterangan" value={row.keterangan} onChange={(e) => updateArrayRow('barang_pinjaman', idx, 'keterangan', e.target.value)} className="app-input-compact sm:col-span-4" />
                                                    <button type="button" onClick={() => removeArrayRow('barang_pinjaman', idx, { nama_barang: '', jumlah: '', keterangan: '' })} className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 sm:col-span-1">&times;</button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {jenis === 'tugas' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Nama Kegiatan *</span><input type="text" required value={form.data.nama_kegiatan} onChange={(e) => form.setData('nama_kegiatan', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Penyelenggara *</span><input type="text" required value={form.data.penyelenggara} onChange={(e) => form.setData('penyelenggara', e.target.value)} className="app-input-compact" /></label>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Hari / Tanggal *</span><input type="text" required value={form.data.hari_tanggal} onChange={(e) => form.setData('hari_tanggal', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Pukul *</span><input type="text" required value={form.data.pukul} onChange={(e) => form.setData('pukul', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Tempat *</span><input type="text" required value={form.data.tempat} onChange={(e) => form.setData('tempat', e.target.value)} className="app-input-compact" /></label>
                                        </div>
                                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-slate-800">Daftar Petugas ({(form.data.petugas ?? []).length})</span>
                                                <button type="button" onClick={() => addArrayRow('petugas', { nama_petugas: '', nim_petugas: '', jabatan_petugas: '' })} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50">+ Tambah Petugas</button>
                                            </div>
                                            {(form.data.petugas ?? []).map((row, idx) => (
                                                <div key={idx} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12">
                                                    <span className="hidden text-center text-xs font-bold text-slate-500 sm:col-span-1 sm:block">{idx + 1}.</span>
                                                    <input type="text" required placeholder="Nama Petugas" value={row.nama_petugas} onChange={(e) => updateArrayRow('petugas', idx, 'nama_petugas', e.target.value)} className="app-input-compact sm:col-span-4" />
                                                    <input type="text" required placeholder="NIM" value={row.nim_petugas} onChange={(e) => updateArrayRow('petugas', idx, 'nim_petugas', e.target.value)} className="app-input-compact sm:col-span-3" />
                                                    <input type="text" required placeholder="Jabatan / Tugas" value={row.jabatan_petugas} onChange={(e) => updateArrayRow('petugas', idx, 'jabatan_petugas', e.target.value)} className="app-input-compact sm:col-span-3" />
                                                    <button type="button" onClick={() => removeArrayRow('petugas', idx, { nama_petugas: '', nim_petugas: '', jabatan_petugas: '' })} className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 sm:col-span-1">&times;</button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {jenis === 'terima_kasih' && (
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Nama Penerima *</span><input type="text" required value={form.data.nama_penerima} onChange={(e) => form.setData('nama_penerima', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Bentuk Dukungan *</span><input type="text" required value={form.data.bentuk_dukungan} onChange={(e) => form.setData('bentuk_dukungan', e.target.value)} placeholder="Dukungan Dana / Fasilitas / Narasumber" className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Nama Kegiatan *</span><input type="text" required value={form.data.nama_kegiatan} onChange={(e) => form.setData('nama_kegiatan', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Penyelenggara *</span><input type="text" required value={form.data.penyelenggara} onChange={(e) => form.setData('penyelenggara', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Hari / Tanggal *</span><input type="text" required value={form.data.hari_tanggal} onChange={(e) => form.setData('hari_tanggal', e.target.value)} className="app-input-compact" /></label>
                                            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Tempat *</span><input type="text" required value={form.data.tempat} onChange={(e) => form.setData('tempat', e.target.value)} className="app-input-compact" /></label>
                                        </div>
                                    </div>
                                )}

                                {jenis === 'notulensi' && (
                                    <div className="mt-4 space-y-4">
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Judul Rapat *
                                            </span>
                                            <input
                                                type="text"
                                                required
                                                value={form.data.judul_rapat}
                                                onChange={(e) => form.setData('judul_rapat', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Hari / Tanggal *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.hari_tanggal}
                                                    onChange={(e) => form.setData('hari_tanggal', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Pukul *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.pukul}
                                                    onChange={(e) => form.setData('pukul', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Tempat *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.tempat}
                                                    onChange={(e) => form.setData('tempat', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Pimpinan Rapat *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.pimpinan_rapat}
                                                    onChange={(e) => form.setData('pimpinan_rapat', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    NIM Pimpinan
                                                </span>
                                                <input
                                                    type="text"
                                                    value={form.data.nim_pimpinan}
                                                    onChange={(e) => form.setData('nim_pimpinan', e.target.value)}
                                                    className="app-input-compact"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                    Jumlah Hadir *
                                                </span>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.data.jumlah_hadir}
                                                    onChange={(e) => form.setData('jumlah_hadir', e.target.value)}
                                                    placeholder="24 Orang"
                                                    className="app-input-compact"
                                                />
                                            </label>
                                        </div>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Pembahasan Rapat *
                                            </span>
                                            <textarea
                                                rows={4}
                                                required
                                                value={form.data.pembahasan}
                                                onChange={(e) => form.setData('pembahasan', e.target.value)}
                                                placeholder="Tuliskan poin-poin pembahasan rapat..."
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Keputusan / Kesimpulan Rapat *
                                            </span>
                                            <textarea
                                                rows={4}
                                                required
                                                value={form.data.keputusan}
                                                onChange={(e) => form.setData('keputusan', e.target.value)}
                                                placeholder="Tuliskan hasil keputusan rapat..."
                                                className="app-input-compact"
                                            />
                                        </label>
                                    </div>
                                )}
                            </div>

                            {/* Section 3: Penandatangan */}
                            <div className="app-card p-6">
                                <h2 className="text-sm font-bold text-slate-900">
                                    3. Penandatangan ({activeType.ttdMode})
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Menyesuaikan struktur tanda tangan pada template {activeType.title}.
                                </p>

                                {jenis === 'undangan' && (
                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Nama Ketua Panitia
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.nama_ketua_panitia}
                                                onChange={(e) => form.setData('nama_ketua_panitia', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                NIM Ketua Panitia
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.nim_ketua_panitia}
                                                onChange={(e) => form.setData('nim_ketua_panitia', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Nama Sekretaris Panitia
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.nama_sekretaris_panitia}
                                                onChange={(e) => form.setData('nama_sekretaris_panitia', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                NIM Sekretaris Panitia
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.nim_sekretaris_panitia}
                                                onChange={(e) => form.setData('nim_sekretaris_panitia', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                    </div>
                                )}

                                {jenis === 'notulensi' ? (
                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Nama Notulis *
                                            </span>
                                            <input
                                                type="text"
                                                required
                                                value={form.data.nama_notulis}
                                                onChange={(e) => form.setData('nama_notulis', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                NIM Notulis
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.nim_notulis}
                                                onChange={(e) => form.setData('nim_notulis', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                    </div>
                                ) : (
                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                Nama Ketua Umum
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.nama_ketua}
                                                onChange={(e) => form.setData('nama_ketua', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                NIM Ketua Umum
                                            </span>
                                            <input
                                                type="text"
                                                value={form.data.nim_ketua}
                                                onChange={(e) => form.setData('nim_ketua', e.target.value)}
                                                className="app-input-compact"
                                            />
                                        </label>
                                        {jenis !== 'undangan' && (
                                            <>
                                                <label className="block">
                                                    <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                        Nama Sekretaris Umum
                                                    </span>
                                                    <input
                                                        type="text"
                                                        value={form.data.nama_sekretaris}
                                                        onChange={(e) => form.setData('nama_sekretaris', e.target.value)}
                                                        className="app-input-compact"
                                                    />
                                                </label>
                                                <label className="block">
                                                    <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                                        NIM Sekretaris Umum
                                                    </span>
                                                    <input
                                                        type="text"
                                                        value={form.data.nim_sekretaris}
                                                        onChange={(e) => form.setData('nim_sekretaris', e.target.value)}
                                                        className="app-input-compact"
                                                    />
                                                </label>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column (35%, Sticky Live Preview & Action) */}
                        <div className="min-w-0 lg:col-span-4">
                            <div className="space-y-5 lg:sticky lg:top-6">
                                {/* Pratinjau Nomor Surat */}
                                <div className="app-card p-6">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                                        Pratinjau Nomor Surat
                                    </p>
                                    <div className="mt-3 rounded-xl border border-blue-200/80 bg-[#EFF6FF] p-3.5">
                                        <p className="break-all font-mono text-xs font-bold tabular-nums leading-relaxed text-[#2563EB]">
                                            {liveNumberPreview}
                                        </p>
                                    </div>
                                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                                        Nomor urut dikunci otomatis oleh sistem saat disimpan untuk mencegah duplikasi.
                                    </p>
                                </div>

                                {/* Ringkasan & Aksi */}
                                <div className="app-card p-6">
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Ringkasan Dokumen
                                    </h3>

                                    <dl className="mt-4 space-y-2.5 text-xs">
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-600">Template &amp; Kode</dt>
                                            <dd className="text-right font-semibold text-slate-900">
                                                {activeType.title} &bull; Kode {activeKode}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-600">Tujuan / Judul</dt>
                                            <dd className="max-w-[180px] truncate text-right font-semibold text-slate-900">
                                                {summaryTarget}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-600">Tanggal</dt>
                                            <dd className="text-right font-semibold text-slate-900">
                                                {formatDateID(form.data.tanggal)}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-600">Penandatangan</dt>
                                            <dd className="text-right font-semibold text-slate-900">
                                                {activeType.ttdMode}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-600">Folder Drive</dt>
                                            <dd className="text-right font-mono text-xs font-semibold text-slate-700">
                                                {driveFolderPath}
                                            </dd>
                                        </div>
                                    </dl>

                                    <button
                                        type="submit"
                                        disabled={form.processing}
                                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm motion-safe:transition-all motion-safe:duration-150 motion-safe:hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow motion-safe:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {form.processing ? 'Menyimpan & Membuat DOCX...' : 'Simpan & Generate (.docx)'}
                                    </button>

                                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                                        File Word (.docx) akan langsung tersimpan ke Google Drive, Surat Keluar, Arsip Digital, dan Log Audit.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </form>
                </>
            )}
        </AuthenticatedLayout>
    );
}
