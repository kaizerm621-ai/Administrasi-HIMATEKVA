import ModalShell from './ModalShell';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

const ROLE_OPTIONS = [
    { value: 'sekretaris_umum', label: 'Sekretaris Umum' },
    { value: 'ketua', label: 'Ketua Himpunan' },
    { value: 'sekretaris_panitia', label: 'Sekretaris Panitia' },
    { value: 'bidang', label: 'Bidang' },
    { value: 'bendahara', label: 'Bendahara' },
    { value: 'pengurus', label: 'Pengurus / Admin' },
];

export default function AddMemberModal({
    open,
    onClose,
    units = [],
    activePeriodName = '2026/2027',
}) {
    const form = useForm({
        name: '',
        email: '',
        password: 'password123',
        unit_id: units[0]?.id ?? '',
        peran: 'bidang',
        admin: false,
    });

    useEffect(() => {
        if (open) {
            form.setData({
                name: '',
                email: '',
                password: 'password123',
                unit_id: units[0]?.id ?? '',
                peran: 'bidang',
                admin: false,
            });
            form.clearErrors();
        }
    }, [open]);

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('organisasi.members.store'), {
            preserveScroll: true,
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
            title="Tambah / Undang Pengurus Baru"
            subtitle={`Penugasan periode aktif ${activePeriodName} (kata sandi awal default: password123)`}
            maxWidth="max-w-lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                        Nama Lengkap
                    </label>
                    <input
                        type="text"
                        required
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        placeholder="Contoh: Siti Rahmawati"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    {form.errors.name && (
                        <p className="mt-1 text-xs text-rose-600">
                            {form.errors.name}
                        </p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                        Email Pribadi
                    </label>
                    <input
                        type="email"
                        required
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        placeholder="rahmawati@himatekva.org"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    {form.errors.email && (
                        <p className="mt-1 text-xs text-rose-600">
                            {form.errors.email}
                        </p>
                    )}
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
                            Unit / Bidang
                        </label>
                        <select
                            value={form.data.unit_id}
                            onChange={(e) =>
                                form.setData('unit_id', e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="">Tanpa Unit</option>
                            {units.map((unit) => (
                                <option key={unit.id} value={unit.id}>
                                    {unit.nama}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Admin Toggle Card */}
                <button
                    type="button"
                    onClick={() => form.setData('admin', !form.data.admin)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                        form.data.admin
                            ? 'border-blue-300 bg-blue-50/70'
                            : 'border-slate-200 bg-slate-50/70'
                    }`}
                >
                    <span className="text-xs font-bold text-blue-900">
                        Berikan Hak Admin Periode Ini (Minimal 2 Admin Aktif)
                    </span>
                    <span
                        className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                            form.data.admin
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-200 text-slate-600'
                        }`}
                    >
                        {form.data.admin ? '[ ON ]' : '[ OFF ]'}
                    </span>
                </button>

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
                            ? 'Menyimpan...'
                            : 'Simpan Penugasan →'}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}
