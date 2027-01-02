import CopyButton from '@/Components/CopyButton';
import ModalShell from '@/Components/Modals/ModalShell';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

const STAGGER_CONTAINER = {
    hidden: {},
    visible: {
        transition: { staggerChildren: 0.05 },
    },
};

const STAGGER_ITEM = {
    hidden: { opacity: 0, y: 10 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
    },
};

const VIEWPORT_OPTS = { once: true, amount: 0.15 };

const KATEGORI_OPTIONS = [
    { value: 'Pembina', label: 'Pimpinan & Pembina' },
    { value: 'BPH', label: 'BPH Inti' },
    { value: 'Bidang', label: 'Bidang' },
    { value: 'MPK', label: 'Majelis Pengawas & Konsultasi (MPK)' },
];

const BIDANG_OPTIONS = [
    'Bidang Akademik',
    'Bidang Pengembangan Sumber Daya Mahasiswa',
    'Bidang Hubungan Masyarakat',
    'Bidang Kewirausahaan',
    'Bidang Minat dan Bakat',
    'Bidang Pengabdian Masyarakat',
    'Bidang Komunikasi dan Informasi',
];

function MemberActions({ member, canManage, onEdit, onDelete }) {
    if (!canManage) return null;

    return (
        <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 print:hidden">
            <button
                type="button"
                onClick={() => onEdit(member)}
                title={`Edit ${member.nama}`}
                aria-label={`Edit ${member.nama}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
            >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
            </button>
            <button
                type="button"
                onClick={() => onDelete(member)}
                title={`Hapus ${member.nama}`}
                aria-label={`Hapus ${member.nama}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
            >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    );
}

export default function StrukturOrganisasiIndex({
    skInfo = {},
    pembina = [],
    bph = [],
    bidangGroups = [],
    mpk = [],
    totalMembers = 0,
    canManage = false,
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [deletingMember, setDeletingMember] = useState(null);
    const [deletingBusy, setDeletingBusy] = useState(false);
    const [collapsedBidang, setCollapsedBidang] = useState({});

    const toggleBidang = (divisi) => {
        setCollapsedBidang((prev) => ({ ...prev, [divisi]: !prev[divisi] }));
    };

    const form = useForm({
        kategori: 'Bidang',
        divisi: BIDANG_OPTIONS[0],
        jabatan: 'Anggota',
        nama: '',
        urutan: '',
    });

    const openAddModal = () => {
        setEditingMember(null);
        form.setData({
            kategori: 'Bidang',
            divisi: BIDANG_OPTIONS[0],
            jabatan: 'Anggota',
            nama: '',
            urutan: '',
        });
        form.clearErrors();
        setModalOpen(true);
    };

    const openEditModal = (member) => {
        setEditingMember(member);
        form.setData({
            kategori: member.kategori,
            divisi: member.divisi ?? '',
            jabatan: member.jabatan,
            nama: member.nama,
            urutan: member.urutan ?? '',
        });
        form.clearErrors();
        setModalOpen(true);
    };

    const handleKategoriChange = (val) => {
        const defaultDivisi =
            val === 'Pembina'
                ? 'Pimpinan & Pembina'
                : val === 'BPH'
                  ? 'BPH Inti'
                  : val === 'MPK'
                    ? 'Majelis Pengawas dan Konsultasi (MPK)'
                    : BIDANG_OPTIONS[0];
        form.setData((prev) => ({
            ...prev,
            kategori: val,
            divisi: defaultDivisi,
        }));
    };

    const submitForm = (e) => {
        e.preventDefault();
        if (editingMember) {
            form.patch(route('struktur-organisasi.update', editingMember.id), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post(route('struktur-organisasi.store'), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deletingMember) return;
        setDeletingBusy(true);
        router.delete(route('struktur-organisasi.destroy', deletingMember.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeletingBusy(false);
                setDeletingMember(null);
            },
        });
    };

    const handlePrint = () => {
        window.print();
    };

    const mpkKetua = mpk.find((m) => m.jabatan.toLowerCase().includes('ketua'));
    const mpkAnggota = mpk.filter((m) => !mpkKetua || m.id !== mpkKetua.id);

    return (
        <AuthenticatedLayout>
            <Head title="Struktur Organisasi HIMATEKVA 2026–2027" />

            <style>{`
                @media print {
                    @page {
                        size: A4 landscape;
                        margin: 10mm;
                    }
                    body {
                        background: #FFFFFF !important;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    aside, header, nav {
                        display: none !important;
                    }
                    main, .lg\\:pl-60 {
                        padding-left: 0 !important;
                        padding: 0 !important;
                        max-width: 100% !important;
                    }
                }
            `}</style>

            <div className="space-y-6">
                {/* Header Halaman */}
                <div className="app-page-header">
                    <div className="space-y-2">
                        {canManage && (
                            <Link
                                href={route('organisasi.index')}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#2563EB] print:hidden"
                            >
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                </svg>
                                <span>Kembali ke Organisasi</span>
                            </Link>
                        )}
                        <div>
                            <h1 className="app-page-title">
                                Struktur Organisasi HIMATEKVA {skInfo.periode ?? '2026–2027'}
                            </h1>
                            <p className="app-page-subtitle">
                                Susunan Kepengurusan &amp; Majelis Pengawas dan Konsultasi (MPK) FKIP Universitas Sulawesi Barat
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700">
                                <span className="text-slate-500">SK Dekan:</span>
                                <span className="font-mono font-semibold text-[#2563EB]">
                                    {skInfo.nomor_sk}
                                </span>
                                <CopyButton text={skInfo.nomor_sk} label="Salin nomor SK" className="print:hidden" />
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700">
                                <span className="text-slate-500">Masa Bakti:</span>
                                <span className="font-semibold text-slate-900">
                                    {skInfo.masa_bakti}
                                </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 tabular-nums">
                                <span className="text-slate-500">Total Tercatat:</span>
                                <span className="font-semibold text-slate-900">
                                    {totalMembers} orang
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 print:hidden">
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="app-btn-secondary"
                        >
                            <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            <span>Cetak / Export PDF</span>
                        </button>

                        {canManage && (
                            <button
                                type="button"
                                onClick={openAddModal}
                                className="app-btn-primary"
                            >
                                <span>+ Tambah Anggota</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* 1. Pimpinan & Pembina */}
                <section aria-label="Pimpinan dan Pembina" className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                            Pimpinan &amp; Pembina
                        </h2>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {pembina.length} pejabat
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {pembina.map((item) => (
                            <div
                                key={item.id}
                                className="group flex items-start justify-between gap-2 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-slate-300"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-slate-500">
                                        {item.jabatan}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-slate-900">
                                        {item.nama}
                                    </p>
                                </div>
                                <MemberActions
                                    member={item}
                                    canManage={canManage}
                                    onEdit={openEditModal}
                                    onDelete={setDeletingMember}
                                />
                            </div>
                        ))}
                    </div>
                </section>

                {/* Connector: Pembina -> BPH Inti */}
                <div className="hidden justify-center lg:flex" aria-hidden="true">
                    <div className="h-6 w-px bg-slate-200" />
                </div>

                {/* 2. BPH Inti */}
                <section aria-label="Badan Pengurus Harian Inti" className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                            Badan Pengurus Harian (BPH Inti)
                        </h2>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {bph.length} pengurus inti
                        </span>
                    </div>

                    {/* Horizontal connector bar on desktop */}
                    <div className="relative">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none hidden lg:block absolute inset-x-[12.5%] -top-3 h-3 border-x border-t border-slate-200 rounded-t-lg"
                        />
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={VIEWPORT_OPTS}
                            variants={STAGGER_CONTAINER}
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            {bph.map((item) => {
                                const isKetua = item.jabatan.toLowerCase().includes('ketua umum');
                                return (
                                    <motion.div
                                        key={item.id}
                                        variants={STAGGER_ITEM}
                                        className={`group flex items-start justify-between gap-2 rounded-xl border p-4 shadow-[0_12px_28px_-18px_rgba(15,35,87,0.22)] transition-colors duration-150 ${
                                            isKetua
                                                ? 'border-blue-200 bg-[#EFF6FF]/70'
                                                : 'border-slate-200/90 bg-white'
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <span
                                                className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${
                                                    isKetua
                                                        ? 'bg-[#2563EB] text-white'
                                                        : 'bg-slate-100 text-slate-700'
                                                }`}
                                            >
                                                {item.jabatan}
                                            </span>
                                            <p className="mt-2.5 text-base font-bold tracking-tight text-slate-900">
                                                {item.nama}
                                            </p>
                                        </div>
                                        <MemberActions
                                            member={item}
                                            canManage={canManage}
                                            onEdit={openEditModal}
                                            onDelete={setDeletingMember}
                                        />
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </div>
                </section>

                {/* Connector: BPH Inti -> 7 Bidang */}
                <div className="hidden justify-center lg:flex" aria-hidden="true">
                    <div className="h-6 w-px bg-slate-200" />
                </div>

                {/* 3. 7 Bidang */}
                <section aria-label="Bidang-Bidang Kepengurusan" className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                            Bidang Kepengurusan
                        </h2>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {bidangGroups.length} bidang
                        </span>
                    </div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_OPTS}
                        variants={STAGGER_CONTAINER}
                        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                    >
                        {bidangGroups.map((group) => {
                            const isOpen = !collapsedBidang[group.divisi];
                            return (
                            <motion.div
                                key={group.divisi}
                                variants={STAGGER_ITEM}
                                className="flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleBidang(group.divisi)}
                                    aria-expanded={isOpen}
                                    className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 text-left transition-colors duration-150 hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/40"
                                >
                                    <h3 className="text-sm font-bold text-slate-900">
                                        {group.divisi}
                                    </h3>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
                                            {group.total} org
                                        </span>
                                        <motion.svg
                                            animate={{ rotate: isOpen ? 180 : 0 }}
                                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                            className="h-4 w-4 text-slate-400 print:hidden"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                        </motion.svg>
                                    </div>
                                </button>

                                {group.koordinator && (
                                    <div className="group flex items-center justify-between gap-2 border-b border-slate-100 bg-[#EFF6FF]/60 px-5 py-3">
                                        <div className="min-w-0">
                                            <span className="text-xs font-semibold text-[#2563EB]">
                                                {group.koordinator.jabatan}
                                            </span>
                                            <p className="mt-0.5 text-sm font-bold text-slate-900">
                                                {group.koordinator.nama}
                                            </p>
                                        </div>
                                        <MemberActions
                                            member={group.koordinator}
                                            canManage={canManage}
                                            onEdit={openEditModal}
                                            onDelete={setDeletingMember}
                                        />
                                    </div>
                                )}

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.ul
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                            className="divide-y divide-slate-100 overflow-hidden px-5 py-1.5"
                                        >
                                            {group.anggota.map((anggota) => (
                                                <li
                                                    key={anggota.id}
                                                    className="group flex items-center justify-between gap-2 py-2.5 text-sm text-slate-700"
                                                >
                                                    <div className="min-w-0">
                                                        <span className="font-medium text-slate-800">
                                                            {anggota.nama}
                                                        </span>
                                                        {anggota.jabatan !== 'Anggota' && (
                                                            <span className="ml-2 text-xs text-slate-500">
                                                                ({anggota.jabatan})
                                                            </span>
                                                        )}
                                                    </div>
                                                    <MemberActions
                                                        member={anggota}
                                                        canManage={canManage}
                                                        onEdit={openEditModal}
                                                        onDelete={setDeletingMember}
                                                    />
                                                </li>
                                            ))}
                                        </motion.ul>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                            );
                        })}
                    </motion.div>
                </section>

                {/* 4. Majelis Pengawas dan Konsultasi (MPK) */}
                <section aria-label="Majelis Pengawas dan Konsultasi" className="border-t border-slate-200/80 pt-6 space-y-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold tracking-tight text-slate-900">
                                Majelis Pengawas dan Konsultasi (MPK)
                            </h2>
                            <p className="text-xs text-slate-500">
                                Lembaga pengawas dan konsultasi independen HIMATEKVA periode {skInfo.periode ?? '2026–2027'}.
                            </p>
                        </div>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {mpk.length} anggota
                        </span>
                    </div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_OPTS}
                        variants={STAGGER_CONTAINER}
                        className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                    >
                        {mpkKetua && (
                            <motion.div
                                variants={STAGGER_ITEM}
                                className="group mb-4 flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-[#EFF6FF]/60 px-4 py-3"
                            >
                                <div className="min-w-0">
                                    <span className="inline-flex rounded-md bg-[#2563EB] px-2 py-0.5 text-xs font-semibold text-white">
                                        {mpkKetua.jabatan}
                                    </span>
                                    <p className="mt-1.5 text-sm font-bold text-slate-900">
                                        {mpkKetua.nama}
                                    </p>
                                </div>
                                <MemberActions
                                    member={mpkKetua}
                                    canManage={canManage}
                                    onEdit={openEditModal}
                                    onDelete={setDeletingMember}
                                />
                            </motion.div>
                        )}

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {mpkAnggota.map((item) => (
                                <motion.div
                                    key={item.id}
                                    variants={STAGGER_ITEM}
                                    className="group flex items-center justify-between gap-2 rounded-lg border border-slate-200/70 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 transition-colors hover:border-slate-300 hover:bg-white"
                                >
                                    <span className="min-w-0 truncate font-medium">
                                        {item.nama}
                                    </span>
                                    <MemberActions
                                        member={item}
                                        canManage={canManage}
                                        onEdit={openEditModal}
                                        onDelete={setDeletingMember}
                                    />
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </section>
            </div>

            {/* Modal Tambah / Edit Anggota */}
            <ModalShell
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingMember ? 'Edit Anggota Struktur' : 'Tambah Anggota Struktur'}
                subtitle={`Periode ${skInfo.periode ?? '2026–2027'} • SK ${skInfo.nomor_sk ?? ''}`}
                maxWidth="max-w-md"
            >
                <form onSubmit={submitForm} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700">
                            Kategori
                        </label>
                        <select
                            value={form.data.kategori}
                            onChange={(e) => handleKategoriChange(e.target.value)}
                            className="app-input mt-1 w-full"
                        >
                            {KATEGORI_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        {form.errors.kategori && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.kategori}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700">
                            Divisi / Bidang
                        </label>
                        {form.data.kategori === 'Bidang' ? (
                            <select
                                value={form.data.divisi}
                                onChange={(e) => form.setData('divisi', e.target.value)}
                                className="app-input mt-1 w-full"
                            >
                                {BIDANG_OPTIONS.map((b) => (
                                    <option key={b} value={b}>
                                        {b}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type="text"
                                value={form.data.divisi}
                                onChange={(e) => form.setData('divisi', e.target.value)}
                                placeholder="Misal: BPH Inti"
                                className="app-input mt-1 w-full"
                            />
                        )}
                        {form.errors.divisi && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.divisi}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700">
                            Jabatan
                        </label>
                        <input
                            type="text"
                            required
                            value={form.data.jabatan}
                            onChange={(e) => form.setData('jabatan', e.target.value)}
                            placeholder="Contoh: Koordinator / Anggota / Sekretaris"
                            className="app-input mt-1 w-full"
                        />
                        {form.errors.jabatan && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.jabatan}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700">
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            required
                            value={form.data.nama}
                            onChange={(e) => form.setData('nama', e.target.value)}
                            placeholder="Masukkan nama lengkap"
                            className="app-input mt-1 w-full"
                        />
                        {form.errors.nama && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.nama}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700">
                            Urutan Tampil (Opsional)
                        </label>
                        <input
                            type="number"
                            min={1}
                            value={form.data.urutan}
                            onChange={(e) => form.setData('urutan', e.target.value)}
                            placeholder="Otomatis di akhir jika kosong"
                            className="app-input mt-1 w-full"
                        />
                    </div>

                    <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="app-btn-secondary w-full sm:w-auto"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="app-btn-primary w-full sm:w-auto"
                        >
                            {form.processing
                                ? 'Menyimpan...'
                                : editingMember
                                  ? 'Simpan Perubahan'
                                  : 'Tambah Anggota'}
                        </button>
                    </div>
                </form>
            </ModalShell>

            {/* Modal Konfirmasi Hapus */}
            <ModalShell
                open={Boolean(deletingMember)}
                onClose={() => setDeletingMember(null)}
                title="Hapus Anggota Struktur?"
                subtitle="Perubahan ini akan tercatat di Log Aktivitas."
                maxWidth="max-w-sm"
            >
                {deletingMember && (
                    <div className="mt-4 space-y-4">
                        <p className="text-sm text-slate-700">
                            Yakin ingin menghapus{' '}
                            <strong className="font-semibold text-slate-900">
                                {deletingMember.nama}
                            </strong>{' '}
                            ({deletingMember.jabatan}) dari daftar struktur organisasi?
                        </p>
                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setDeletingMember(null)}
                                className="app-btn-secondary w-full sm:w-auto"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={deletingBusy}
                                onClick={confirmDelete}
                                className="app-btn-danger w-full sm:w-auto"
                            >
                                {deletingBusy ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                )}
            </ModalShell>
        </AuthenticatedLayout>
    );
}
