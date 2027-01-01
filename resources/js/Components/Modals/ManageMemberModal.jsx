import ModalShell from './ModalShell';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

const ROLE_LABELS = {
    ketua: 'Ketua Himpunan',
    sekretaris_umum: 'Sekretaris Umum',
    sekretaris_panitia: 'Sekretaris Panitia',
    bidang: 'Bidang',
    bendahara: 'Bendahara',
    pengurus: 'Pengurus / Admin',
};

const ROLE_OPTIONS = [
    { value: 'sekretaris_umum', label: 'Sekretaris Umum' },
    { value: 'ketua', label: 'Ketua Himpunan' },
    { value: 'sekretaris_panitia', label: 'Sekretaris Panitia' },
    { value: 'bidang', label: 'Bidang' },
    { value: 'bendahara', label: 'Bendahara' },
    { value: 'pengurus', label: 'Pengurus / Admin' },
];

export default function ManageMemberModal({
    open,
    onClose,
    member,
    units = [],
    activeAdminCount = 0,
    activePeriodName = '2026/2027',
}) {
    const form = useForm({
        unit_id: '',
        peran: 'bidang',
        admin: false,
        status: 'aktif',
    });

    useEffect(() => {
        if (open && member) {
            form.setData({
                unit_id: member.unit_id ?? '',
                peran: member.peran ?? 'bidang',
                admin: Boolean(member.admin),
                status: member.status ?? 'aktif',
            });
            form.clearErrors();
        }
    }, [open, member]);

    if (!member) return null;

    const isMemberCurrentlyAdmin =
        member.status === 'aktif' &&
        (member.admin || member.peran === 'sekretaris_umum');
    const showAdminWarning = isMemberCurrentlyAdmin && activeAdminCount <= 2;

    const handleSubmit = (e) => {
        e.preventDefault();
        form.patch(route('organisasi.members.update', member.id), {
            preserveScroll: true,
            onSuccess: () => onClose?.(),
        });
    };

    return (
        <ModalShell
            open={open}
            onClose={onClose}
            title="Kelola Penugasan & Hak Admin"
            maxWidth="max-w-lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {showAdminWarning && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
                        Peringatan: Saat ini hanya tersisa {activeAdminCount} Admin
                        Aktif. Hak Admin terakhir tidak dapat dicabut sebelum
                        menunjuk Admin pengganti.
                    </div>
                )}

                {form.errors.admin && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                        {form.errors.admin}
                    </div>
                )}

                {/* Account & Role Details */}
                <div className="space-y-1.5 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">
                    <p>
                        &bull; Akun:{' '}
                        <span className="font-semibold text-slate-900">
                            {member.name}
                        </span>{' '}
                        ({member.email})
                    </p>
                    <p>
                        &bull; Peran saat ini:{' '}
                        <span className="font-semibold text-slate-900">
                            {ROLE_LABELS[member.peran] ?? member.peran}
                        </span>{' '}
                        &bull; Status:{' '}
                        <span className="font-semibold text-slate-900">
                            {member.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                        </span>{' '}
                        (Periode {activePeriodName})
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-800">
                            Peran
                        </label>
                        <select
                            value={form.data.peran}
                            onChange={(e) =>
                                form.setData('peran', e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            {ROLE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-800">
                            Status Akun
                        </label>
                        <select
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData('status', e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="aktif">Aktif</option>
                            <option value="nonaktif">Nonaktif</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                        Unit / Bidang
                    </label>
                    <select
                        value={form.data.unit_id}
                        onChange={(e) => form.setData('unit_id', e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                        <option value="">Tanpa Unit</option>
                        {units.map((u) => (
                            <option key={u.id} value={u.id}>
                                {u.nama}
                            </option>
                        ))}
                    </select>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-800">
                    <input
                        type="checkbox"
                        checked={form.data.admin}
                        onChange={(e) =>
                            form.setData('admin', e.target.checked)
                        }
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Hak Admin Aktif</span>
                </label>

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
                        {form.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}
