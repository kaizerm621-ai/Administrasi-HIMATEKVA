import AddMemberModal from '@/Components/Modals/AddMemberModal';
import AuditLogDrawer from '@/Components/Modals/AuditLogDrawer';
import ClosePeriodModal from '@/Components/Modals/ClosePeriodModal';
import ManageMemberModal from '@/Components/Modals/ManageMemberModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const ROLE_LABELS = {
    ketua: 'Ketua Himpunan',
    sekretaris_umum: 'Sekretaris Umum',
    sekretaris_panitia: 'Sek. Panitia',
    bidang: 'Bidang',
    bendahara: 'Bendahara',
    pengurus: 'Admin',
};

const ROLE_OPTIONS = [
    { value: 'sekretaris_umum', label: 'Sekretaris Umum' },
    { value: 'ketua', label: 'Ketua Himpunan' },
    { value: 'sekretaris_panitia', label: 'Sekretaris Panitia' },
    { value: 'bidang', label: 'Bidang' },
    { value: 'bendahara', label: 'Bendahara' },
    { value: 'pengurus', label: 'Pengurus / Admin' },
];

export default function OrganisasiIndex({
    activePeriodData = null,
    closedPeriods = [],
    assignments = [],
    units = [],
    checklist = {},
    numberSequences = [],
    targetYear = 2026,
    auditLogs = [],
}) {
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [showAuditModal, setShowAuditModal] = useState(false);
    const [showFormatModal, setShowFormatModal] = useState(false);
    const [showClosePeriodModal, setShowClosePeriodModal] = useState(false);
    const [closingPeriod, setClosingPeriod] = useState(false);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setShowAddModal(false);
                setEditingMember(null);
                setShowAuditModal(false);
                setShowFormatModal(false);
                setShowClosePeriodModal(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const addForm = useForm({
        name: '',
        email: '',
        password: 'password123',
        unit_id: units[0]?.id ?? '',
        peran: 'bidang',
        admin: false,
    });

    const editForm = useForm({
        unit_id: '',
        peran: 'bidang',
        admin: false,
        status: 'aktif',
    });

    const activeFormat =
        numberSequences[0]?.format ??
        '{urutan}/{kode_jenis}/HIMATEKVA/{bulan}/{tahun}';

    const formatForm = useForm({
        tahun: targetYear,
        format: activeFormat,
    });

    const openEditModal = (member) => {
        setEditingMember(member);
    };

    const submitAddMember = (e) => {
        e.preventDefault();
        addForm.post(route('organisasi.members.store'), {
            onSuccess: () => {
                setShowAddModal(false);
                addForm.reset();
            },
        });
    };

    const submitEditMember = (e) => {
        e.preventDefault();
        if (!editingMember) return;
        editForm.patch(route('organisasi.members.update', editingMember.id), {
            onSuccess: () => setEditingMember(null),
        });
    };

    const submitFormat = (e) => {
        e.preventDefault();
        formatForm.patch(route('organisasi.format.update'), {
            onSuccess: () => setShowFormatModal(false),
        });
    };

    const handleClosePeriod = () => {
        if (!checklist.can_close_period) return;
        setShowClosePeriodModal(true);
    };

    const confirmClosePeriod = () => {
        setClosingPeriod(true);
        router.post(
            route('organisasi.period.close'),
            {},
            {
                onFinish: () => {
                    setClosingPeriod(false);
                    setShowClosePeriodModal(false);
                },
            },
        );
    };

    return (
        <AuthenticatedLayout>
            <Head title="Organisasi & Pengaturan - HIMATEKVA" />

            {/* Header */}
            <div className="app-page-header">
                <div>
                    <h1 className="app-page-title">
                        Organisasi &amp; Pengaturan
                    </h1>
                    <p className="app-page-subtitle">
                        Kelola akun pribadi, penugasan per periode, serah terima periode, dan format penomoran surat
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
                    <Link
                        href={route('struktur-organisasi.index')}
                        className="app-btn-secondary w-full sm:w-auto"
                    >
                        <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>Struktur Organisasi</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setShowAuditModal(true)}
                        className="app-btn-secondary w-full sm:w-auto"
                    >
                        <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span>Lihat Log Audit</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        className="app-btn-primary w-full sm:w-auto"
                    >
                        <span>+ Tambah Pengurus</span>
                    </button>
                </div>
            </div>

            {/* 2-Column Layout */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left: Daftar Penugasan Periode */}
                <div className="min-w-0 app-card p-4 sm:p-6 lg:col-span-8">
                    <h2 className="text-sm font-bold text-slate-900">
                        Daftar Penugasan Periode {activePeriodData?.nama ?? '—'}
                    </h2>

                    <div className="mt-3">
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                checklist.min_admin_met
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-amber-50 text-amber-700'
                            }`}
                        >
                            <span>{checklist.min_admin_met ? 'âœ“' : '!'}</span>
                            <span>
                                Syarat Min. 2 Admin Aktif:{' '}
                                {checklist.min_admin_met
                                    ? 'Terpenuhi'
                                    : 'Belum Terpenuhi'}{' '}
                                ({checklist.active_admin_count ?? 0}/2)
                            </span>
                        </span>
                    </div>

                    <div className="mt-5 hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-sm leading-6 text-slate-700">
                            <thead>
                                <tr className="border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    <th className="py-3 px-4">Nama &amp; Email Pribadi</th>
                                    <th className="py-3 px-4">Peran</th>
                                    <th className="py-3 px-4">Hak Admin</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {assignments.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="py-10 text-center text-xs text-slate-400"
                                        >
                                            Belum ada penugasan pengurus pada periode aktif.
                                        </td>
                                    </tr>
                                ) : (
                                    assignments.map((member) => {
                                        const isMemberAdmin =
                                            member.admin ||
                                            member.peran === 'sekretaris_umum';
                                        return (
                                            <tr
                                                key={member.id}
                                                className="transition hover:bg-slate-50/70"
                                            >
                                                <td className="py-3.5 pr-4">
                                                    <div className="font-semibold text-slate-900">
                                                        {member.name}
                                                    </div>
                                                    <div className="mt-0.5 text-xs text-slate-600">
                                                        {member.email}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3.5 text-slate-700">
                                                    {ROLE_LABELS[member.peran] ??
                                                        member.peran}
                                                </td>
                                                <td className="px-3 py-3.5">
                                                    {isMemberAdmin ? (
                                                        <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                                                            Admin Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-3 py-3.5">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                            member.status ===
                                                            'aktif'
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-rose-50 text-rose-600'
                                                        }`}
                                                    >
                                                        {member.status === 'aktif'
                                                            ? 'Aktif'
                                                            : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 pl-3 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(member)
                                                        }
                                                        className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                                    >
                                                        Kelola
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="mt-4 space-y-3 md:hidden">
                        {assignments.length === 0 ? (
                            <div className="app-empty px-4 py-8">
                                <p className="text-xs font-semibold text-slate-700">Belum ada penugasan pengurus pada periode aktif</p>
                                <p className="mt-1 text-xs text-slate-600">Tambahkan pengurus untuk mulai mendistribusikan peran periode ini.</p>
                            </div>
                        ) : (
                            assignments.map((member) => {
                                const isMemberAdmin =
                                    member.admin || member.peran === 'sekretaris_umum';
                                return (
                                    <div
                                        key={member.id}
                                        className="border-b border-slate-100 bg-white p-3.5 transition-colors last:border-b-0 hover:bg-slate-50/70"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <div className="break-words text-xs font-semibold text-slate-900">
                                                    {member.name}
                                                </div>
                                                <div className="break-all text-xs text-slate-600">
                                                    {member.email}
                                                </div>
                                            </div>
                                            <span
                                                className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    member.status === 'aktif'
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-rose-50 text-rose-600'
                                                }`}
                                            >
                                                {member.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                                            <div className="flex flex-wrap items-center gap-1.5 text-slate-600">
                                                <span className="font-medium">
                                                    {ROLE_LABELS[member.peran] ?? member.peran}
                                                </span>
                                                {isMemberAdmin ? (
                                                    <span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                                                        Admin Aktif
                                                    </span>
                                                ) : null}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(member)}
                                                className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                                            >
                                                Kelola
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                        <svg className="h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>
                            Gunakan akun pribadi tanpa akun bersama. Anggota biasa tidak memiliki akun di sistem.
                        </span>
                    </div>
                </div>

                {/* Right Column */}
                <div className="min-w-0 space-y-5 lg:col-span-4">
                    {/* Card 1: Periode & Checklist Serah Terima */}
                    <div className="app-card p-4 sm:p-6">
                        <h2 className="text-sm font-bold text-slate-900">
                            Periode &amp; Checklist Serah Terima
                        </h2>

                        <div className="mt-4 space-y-3">
                            {activePeriodData ? (
                                <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-slate-900">
                                            Periode {activePeriodData.nama}
                                        </span>
                                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold uppercase text-emerald-700">
                                            Aktif
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-600">
                                        {activePeriodData.mulai} s.d.{' '}
                                        {activePeriodData.selesai}
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                                    Tidak ada periode aktif saat ini.
                                </div>
                            )}

                            {closedPeriods.map((period) => (
                                <div
                                    key={period.id}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5"
                                >
                                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                                        <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                        <span>Periode {period.nama}</span>
                                    </div>
                                    <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-xs font-semibold text-slate-600">
                                        DITUTUP &bull; Hanya baca
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Checklist */}
                        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                            <div className="text-xs font-extrabold uppercase tracking-[0.09em] text-slate-600">
                                Checklist Tutup Periode
                            </div>

                            <div className="mt-3 space-y-2.5 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="flex items-center gap-2 text-slate-600">
                                        <span
                                            className={`h-2 w-2 rounded-full ${
                                                checklist.open_letters_count === 0
                                                    ? 'bg-emerald-500'
                                                    : 'bg-amber-500'
                                            }`}
                                        />
                                        <span>Surat terbuka belum selesai</span>
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            checklist.open_letters_count === 0
                                                ? 'text-emerald-600'
                                                : 'text-amber-600'
                                        }`}
                                    >
                                        {checklist.open_letters_count ?? 0} surat
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="flex items-center gap-2 text-slate-600">
                                        <span
                                            className={`h-2 w-2 rounded-full ${
                                                checklist.missing_final_files_count ===
                                                0
                                                    ? 'bg-emerald-500'
                                                    : 'bg-amber-500'
                                            }`}
                                        />
                                        <span>Berkas final kurang</span>
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            checklist.missing_final_files_count ===
                                            0
                                                ? 'text-emerald-600'
                                                : 'text-amber-600'
                                        }`}
                                    >
                                        {checklist.missing_final_files_count ?? 0}{' '}
                                        berkas
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="flex items-center gap-2 text-slate-600">
                                        <span
                                            className={`h-2 w-2 rounded-full ${
                                                checklist.min_admin_met
                                                    ? 'bg-emerald-500'
                                                    : 'bg-amber-500'
                                            }`}
                                        />
                                        <span>Minimal 2 Admin aktif</span>
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            checklist.min_admin_met
                                                ? 'text-emerald-600'
                                                : 'text-amber-600'
                                        }`}
                                    >
                                        {checklist.min_admin_met
                                            ? 'Terpenuhi'
                                            : 'Belum'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            disabled={!checklist.can_close_period}
                            onClick={handleClosePeriod}
                            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                                checklist.can_close_period
                                    ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                    : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                            }`}
                        >
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            <span>Tutup Periode &amp; Jadikan Hanya baca</span>
                        </button>
                    </div>

                    {/* Card 2: Format Penomoran Surat (Kode A-E) */}
                    <div className="app-card p-4 sm:p-6">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-bold text-slate-900">
                                Format Penomoran Surat (Kode A–E)
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowFormatModal(true)}
                                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                            >
                                Ubah
                            </button>
                        </div>

                        <div className="mt-4 break-all rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-3 font-mono text-xs text-slate-700">
                            {activeFormat}
                        </div>

                        <div className="mt-3 text-xs text-slate-600">
                            <div>Contoh hasil penomoran:</div>
                            <div className="mt-1 font-semibold text-blue-600 break-all">
                                A.046/PELANTIKAN/HIMATEKVA/FKIP-UNSULBAR/X/{targetYear}
                            </div>
                        </div>

                        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                            Urutan nomor direset tiap tahun per kode (A–E). Revisi mempertahankan nomor; nomor batal tidak dipakai ulang.
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal: Format Penomoran */}
            {showFormatModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4">
                    <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_24px_60px_-24px_rgba(15,35,87,0.45)] sm:p-6">
                        <h3 className="text-base font-bold text-slate-900">
                            Ubah Format Penomoran ({targetYear})
                        </h3>
                        <form onSubmit={submitFormat} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Template Format (Kode A–E)
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formatForm.data.format}
                                    onChange={(e) =>
                                        formatForm.setData(
                                            'format',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs"
                                />
                            </div>
                            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowFormatModal(false)}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 sm:w-auto"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={formatForm.processing}
                                    className="app-btn-primary w-full sm:w-auto"
                                >
                                    Simpan Format
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <AuditLogDrawer
                open={showAuditModal}
                onClose={() => setShowAuditModal(false)}
                auditLogs={auditLogs}
            />

            <AddMemberModal
                open={showAddModal}
                onClose={() => setShowAddModal(false)}
                units={units}
                activePeriodName={activePeriodData?.nama ?? '2026/2027'}
            />

            <ManageMemberModal
                open={Boolean(editingMember)}
                onClose={() => setEditingMember(null)}
                member={editingMember}
                units={units}
                activeAdminCount={checklist.active_admin_count ?? 0}
                activePeriodName={activePeriodData?.nama ?? '2026/2027'}
            />

            <ClosePeriodModal
                open={showClosePeriodModal}
                onClose={() => setShowClosePeriodModal(false)}
                activePeriodName={activePeriodData?.nama ?? '2026/2027'}
                checklist={checklist}
            />
        </AuthenticatedLayout>
    );
}
