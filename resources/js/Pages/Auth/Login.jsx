import HimatekvaLogo from '@/Components/HimatekvaLogo';
import InputError from '@/Components/InputError';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

const LETTER_CATEGORIES = [
    { code: 'A', name: 'Internal', detail: 'Surat internal himpunan' },
    { code: 'B', name: 'Eksternal', detail: 'Surat ke pihak luar' },
    { code: 'C', name: 'Tugas / Mandat', detail: 'Penugasan pengurus' },
    { code: 'D', name: 'Sertifikat', detail: 'Piagam & sertifikat' },
    { code: 'E', name: 'Keputusan / SK', detail: 'Surat keputusan resmi' },
];

const WORKFLOW_STEPS = [
    'Pengajuan',
    'Pemeriksaan',
    'Penerbitan Nomor',
    'Arsip Digital',
];

function EyeIcon({ hidden }) {
    return (
        <svg
            className="h-[18px] w-[18px]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
        >
            {hidden ? (
                <>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </>
            ) : (
                <>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </>
            )}
        </svg>
    );
}

function ChevronRightIcon() {
    return (
        <svg
            className="h-3 w-3 shrink-0 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.2}
            aria-hidden="true"
        >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
    );
}

export default function Login({ status, canResetPassword }) {
    const { activePeriod } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const periodLabel = activePeriod?.nama
        ? activePeriod.nama.replace('/', '–')
        : null;

    return (
        <div className="flex min-h-screen flex-col bg-white lg:flex-row">
            <Head title="Login - HIMATEKVA" />

            {/* Identity panel — shown below the form on mobile */}
            <aside className="relative order-2 flex w-full flex-col justify-between overflow-hidden border-t border-slate-200/80 bg-white px-6 py-10 sm:px-12 sm:py-12 lg:order-1 lg:w-[48%] lg:border-r lg:border-t-0 lg:px-14 lg:py-10 xl:px-20">
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.45]"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, #F1F5F9 1px, transparent 1px), linear-gradient(to bottom, #F1F5F9 1px, transparent 1px)',
                        backgroundSize: '32px 32px',
                    }}
                    aria-hidden="true"
                />

                <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200/80">
                            <HimatekvaLogo className="h-9 w-9" />
                        </span>
                        <div className="min-w-0">
                            <div className="text-[17px] font-extrabold tracking-[-0.025em] text-slate-900">
                                HIMATEKVA
                            </div>
                            <div className="text-xs font-medium text-slate-500">
                                FKIP Univ. Sulawesi Barat
                            </div>
                        </div>
                    </div>

                    {periodLabel && (
                        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 shadow-2xs tabular-nums">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Periode {periodLabel}
                        </span>
                    )}
                </div>

                <div className="relative mt-10 lg:mt-6">
                    <h2 className="max-w-[480px] text-3xl font-extrabold leading-[1.12] tracking-[-0.035em] text-slate-900 sm:text-[40px]">
                        Administrasi persuratan &amp; arsip terpadu
                    </h2>
                    <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-slate-500">
                        Satu jalur resmi dari pengajuan hingga arsip digital, dengan
                        penomoran otomatis dan jejak audit pada setiap berkas.
                    </p>

                    {/* Bukti fakta sistem */}
                    <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 shadow-2xs sm:grid-cols-3">
                        <div className="bg-white px-4 py-3">
                            <p className="text-[10px] font-extrabold tracking-[0.1em] text-slate-500">
                                PERIODE AKTIF
                            </p>
                            <p className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">
                                {periodLabel ?? '—'}
                            </p>
                        </div>
                        <div className="bg-white px-4 py-3">
                            <p className="text-[10px] font-extrabold tracking-[0.1em] text-slate-500">
                                KODE AGENDA
                            </p>
                            <p className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">
                                5 <span className="text-xs font-semibold text-slate-500">A–E</span>
                            </p>
                        </div>
                        <div className="col-span-2 bg-white px-4 py-3 sm:col-span-1">
                            <p className="text-[10px] font-extrabold tracking-[0.1em] text-slate-500">
                                JEJAK AUDIT
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-lg font-extrabold tracking-tight text-emerald-700">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                Aktif
                            </p>
                        </div>
                    </div>

                    {/* Buku agenda kategori A–E */}
                    <div className="mt-8 overflow-hidden app-card shadow-[0_20px_44px_-26px_rgba(15,35,87,0.4)]">
                        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
                            <span className="text-[11px] font-extrabold tracking-[0.1em] text-slate-700">
                                KATEGORI AGENDA SURAT
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Nomor tidak dipakai ulang
                            </span>
                        </div>

                        <ul className="divide-y divide-slate-100">
                            {LETTER_CATEGORIES.map((category) => (
                                <li
                                    key={category.code}
                                    className="flex items-center gap-3.5 px-4 py-2.5"
                                >
                                    <span
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums ${
                                            category.code === 'A'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-100 text-slate-700'
                                        }`}
                                    >
                                        {category.code}
                                    </span>
                                    <span className="w-[132px] shrink-0 text-xs font-bold text-slate-900 sm:w-[150px]">
                                        {category.name}
                                    </span>
                                    <span className="min-w-0 flex-1 truncate text-xs text-slate-500">
                                        {category.detail}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Alur persuratan */}
                    <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2">
                        {WORKFLOW_STEPS.map((step, index) => (
                            <div key={step} className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs">
                                    <span className="text-[10px] font-extrabold text-blue-600 tabular-nums">
                                        {index + 1}
                                    </span>
                                    {step}
                                </span>
                                {index < WORKFLOW_STEPS.length - 1 && (
                                    <ChevronRightIcon />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <p className="relative mt-8 text-xs font-medium text-slate-400 tabular-nums">
                    &copy; {periodLabel ? `${periodLabel} ` : ''}HIMATEKVA ·
                    Sistem Administrasi Persuratan &amp; Arsip
                </p>
            </aside>

            {/* Authentication panel — leads on mobile */}
            <main className="order-1 flex w-full flex-col justify-center bg-[#0F2357] px-6 py-10 text-white sm:px-12 sm:py-14 lg:order-2 lg:w-[52%] lg:px-16 xl:px-24">
                <div className="login-rise mx-auto w-full max-w-[420px]">
                    <div className="mb-10 flex items-center gap-3 lg:hidden">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white p-1">
                            <HimatekvaLogo className="h-full w-full" />
                        </span>
                        <div>
                            <div className="text-sm font-extrabold tracking-[-0.02em] text-white">
                                HIMATEKVA
                            </div>
                            <div className="text-[11px] font-medium text-slate-300">
                                FKIP Univ. Sulawesi Barat
                            </div>
                        </div>
                    </div>

                    <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-white">
                        Login
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        Masuk menggunakan akun pengurus aktif.
                    </p>

                    {status && (
                        <div
                            role="status"
                            className="mt-6 rounded-[10px] border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
                        >
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-9 space-y-6" noValidate>
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-semibold text-slate-200"
                            >
                                Email Pengurus
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                autoComplete="username"
                                autoFocus
                                placeholder="sekum@himatekva.org"
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-2 block h-12 w-full rounded-[10px] border border-white/15 bg-[#09173D] px-4 text-sm text-white caret-blue-300 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35"
                            />
                            <InputError
                                message={errors.email}
                                className="mt-2 text-rose-300"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-xs font-semibold text-slate-200"
                            >
                                Kata Sandi
                            </label>
                            <div className="relative mt-2">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    autoComplete="current-password"
                                    placeholder="Masukkan kata sandi"
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    className="block h-12 w-full rounded-[10px] border border-white/15 bg-[#09173D] pl-4 pr-12 text-sm text-white caret-blue-300 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Sembunyikan kata sandi'
                                            : 'Tampilkan kata sandi'
                                    }
                                    aria-pressed={showPassword}
                                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-[10px] text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
                                >
                                    <EyeIcon hidden={!showPassword} />
                                </button>
                            </div>
                            <InputError
                                message={errors.password}
                                className="mt-2 text-rose-300"
                            />
                        </div>

                        {canResetPassword && (
                            <div className="flex justify-end">
                                <Link
                                    href={route('password.request')}
                                    className="text-xs font-semibold text-blue-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F2357]"
                                >
                                    Lupa kata sandi?
                                </Link>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={processing}
                            className="group flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2563EB] px-4 text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(37,99,235,0.65)] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F2357] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? (
                                <>
                                    <svg
                                        className="h-4 w-4 animate-spin"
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
                                    <span>Memproses...</span>
                                </>
                            ) : (
                                <>
                                    <span>Masuk ke Sistem</span>
                                    <svg
                                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M5 12h14m-6-6l6 6-6 6"
                                        />
                                    </svg>
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-9 border-t border-white/15 pt-5 text-center text-xs leading-relaxed text-slate-300">
                        Ada kendala login? Hubungi Admin HIMATEKVA
                    </p>
                </div>
            </main>
        </div>
    );
}
