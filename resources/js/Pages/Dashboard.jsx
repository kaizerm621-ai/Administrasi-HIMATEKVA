import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';

const ROLE_LABELS = {
    ketua: 'Ketua',
    sekretaris_umum: 'Sekretaris Umum',
    sekretaris_panitia: 'Sekretaris Panitia',
    bidang: 'Bidang',
    bendahara: 'Bendahara',
    pengurus: 'Pengurus',
};

export default function Dashboard({ letterSequences = [] }) {
    const { auth, activePeriod } = usePage().props;
    const user = auth?.user;
    const assignment = auth?.assignment;

    const roleLabel = assignment?.peran
        ? ROLE_LABELS[assignment.peran] ?? assignment.peran
        : 'Belum ada penugasan pada periode aktif';

    const unitLabel = assignment?.unit?.nama ?? 'Tidak terikat unit';

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Dashboard Administrasi
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Ringkasan akun aktif, periode kepengurusan, dan status penomoran surat terakhir.
                    </p>
                </div>
            }
        >
            <Head title="Dashboard" />

            {/* Ringkasan Pengguna, Peran, dan Periode */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Pengguna Aktif
                    </div>
                    <div className="mt-2 text-lg font-bold text-slate-900">
                        {user?.name}
                    </div>
                    <div className="mt-1 text-sm text-slate-500">
                        {user?.email}
                    </div>
                    <div className="mt-3">
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            Status: {user?.status ?? 'aktif'}
                        </span>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Peran & Unit Aktif
                    </div>
                    <div className="mt-2 text-lg font-bold text-slate-900">
                        {roleLabel}
                    </div>
                    <div className="mt-1 text-sm text-slate-500">
                        {assignment ? unitLabel : 'Hubungi Admin untuk penugasan'}
                    </div>
                    {assignment?.admin && (
                        <div className="mt-3">
                            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                                Hak Akses Admin
                            </span>
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Periode Kepengurusan
                    </div>
                    <div className="mt-2 text-lg font-bold text-slate-900">
                        {activePeriod?.nama ?? 'Tidak Ada Periode Aktif'}
                    </div>
                    <div className="mt-1 text-sm text-slate-500">
                        {activePeriod
                            ? `${activePeriod.mulai} s.d. ${activePeriod.selesai}`
                            : 'Silakan aktifkan periode di pengaturan'}
                    </div>
                    {activePeriod && (
                        <div className="mt-3">
                            <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
                                Periode Berjalan
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Kartu Informasi Nomor Surat Terakhir A-E */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Informasi Nomor Surat Terakhir (Kategori A–E)
                        </h2>
                        <p className="text-sm text-slate-500">
                            Urutan nomor surat terakhir yang tercatat pada tahun berjalan.
                        </p>
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {letterSequences.map((seq) => (
                        <div
                            key={seq.kode}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30"
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                                        {seq.kode}
                                    </span>
                                    <span className="text-xs font-medium text-slate-400">
                                        {seq.tahun}
                                    </span>
                                </div>
                                <h3 className="mt-3 text-sm font-semibold text-slate-800">
                                    {seq.nama}
                                </h3>
                            </div>

                            <div className="mt-4 border-t border-slate-200/70 pt-3">
                                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                                    Urutan Terakhir
                                </div>
                                <div className="mt-0.5 text-2xl font-bold tabular-nums text-slate-900">
                                    {String(seq.urutan_terakhir).padStart(3, '0')}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
