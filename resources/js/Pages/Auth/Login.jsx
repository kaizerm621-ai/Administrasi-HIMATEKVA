import HimatekvaLogo from '@/Components/HimatekvaLogo';
import InputError from '@/Components/InputError';
import InstallPwaBanner from '@/Components/InstallPwaBanner';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { lazy, Suspense, useState } from 'react';

const HeroParticles = lazy(() => import('@/Components/HeroParticles'));

const AGENDA_PILLS = [
    { code: 'A', name: 'Internal' },
    { code: 'B', name: 'Eksternal' },
    { code: 'C', name: 'Tugas' },
    { code: 'D', name: 'Sertifikat' },
    { code: 'E', name: 'SK' },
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
        : '2026–2027';

    const hasError = Boolean(errors.email || errors.password);

    return (
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] font-editorial text-slate-900 lg:flex-row">
            <Head title="Login - HIMATEKVA" />

            {/* Left Editorial Identity Panel — shown below form on mobile */}
            <aside className="relative order-2 flex w-full flex-col justify-between overflow-hidden border-t border-slate-200/80 bg-white px-6 py-10 sm:px-12 sm:py-12 lg:order-1 lg:w-[46%] lg:border-r lg:border-t-0 lg:px-14 lg:py-12 xl:px-16">
                {/* Soft subtle architectural tint */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-50/80 blur-3xl"
                />

                {/* Top Brand */}
                <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                    >
                        <HimatekvaLogo className="h-11 w-11 shrink-0" />
                        <div>
                            <div className="font-display text-base font-bold tracking-[-0.02em] text-slate-900 transition-colors group-hover:text-[#2563EB]">
                                HIMATEKVA
                            </div>
                            <div className="text-xs font-medium text-slate-600">
                                FKIP Univ. Sulawesi Barat
                            </div>
                        </div>
                    </Link>

                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm tabular-nums">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Periode {periodLabel}
                    </span>
                </div>

                {/* Middle Editorial Showcase */}
                <div className="relative my-10 lg:my-8">
                    <h2 className="max-w-md font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-slate-900 sm:text-[40px]">
                        Administrasi Persuratan &amp;{' '}
                        <span className="font-serif-accent text-[1.12em] font-normal italic tracking-normal text-[#2563EB]">
                            Arsip Terpadu
                        </span>
                    </h2>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
                        Satu jalur resmi dari pengajuan hingga pengarsipan digital, dengan penomoran otomatis dan jejak audit pada setiap berkas.
                    </p>

                    {/* 3 Quick Real Facts */}
                    <div className="mt-7 grid grid-cols-3 gap-3">
                        <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-3">
                            <div className="font-display text-lg font-bold text-slate-900 tabular-nums">
                                46
                            </div>
                            <div className="text-xs text-slate-600">Pengurus</div>
                        </div>
                        <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-3">
                            <div className="font-display text-lg font-bold text-[#2563EB] tabular-nums">
                                7 Bidang
                            </div>
                            <div className="text-xs text-slate-600">Unit Kerja</div>
                        </div>
                        <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-3">
                            <div className="font-display text-lg font-bold text-slate-900 tabular-nums">
                                11 MPK
                            </div>
                            <div className="text-xs text-slate-600">Pengawas</div>
                        </div>
                    </div>

                    {/* Dark Navy Contrast Sample Card */}
                    <div className="mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#07122E] via-[#0B1D4A] to-[#112A6B] p-5 text-white shadow-[0_20px_48px_-24px_rgba(10,22,51,0.45)]">
                        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                            <span className="font-display text-xs font-bold tracking-wide text-slate-200">
                                Penomoran Agenda Resmi
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                Terverifikasi
                            </span>
                        </div>

                        <div className="mt-3.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs font-medium text-blue-300">
                            A.046/PELANTIKAN/HIMATEKVA/FKIP-UNSULBAR/X/2026
                        </div>

                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                            {AGENDA_PILLS.map((item) => (
                                <span
                                    key={item.code}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-200"
                                >
                                    <span className="font-mono font-bold text-amber-300">{item.code}</span>
                                    <span>{item.name}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500">
                    <p className="font-mono text-[11px] text-slate-500">
                        SK: 169/UN55.F8/HK.03.01/2026
                    </p>
                    <Link
                        href="/"
                        className="font-semibold text-slate-700 transition-colors hover:text-[#2563EB]"
                    >
                        &larr; Kembali ke Beranda
                    </Link>
                </div>
            </aside>

            {/* Right Authentication Panel — leads on mobile */}
            <main className="relative order-1 flex w-full flex-col justify-center overflow-hidden bg-[#0B1221] px-5 py-12 text-white sm:px-12 sm:py-16 lg:order-2 lg:w-[54%] lg:px-14 xl:px-20">
                <style>{`
                    @keyframes login-glow-drift {
                        0% { transform: translate3d(0, 0, 0) scale(1); }
                        100% { transform: translate3d(20px, -16px, 0) scale(1.06); }
                    }
                    @media (prefers-reduced-motion: no-preference) {
                        .login-ambient-1 { animation: login-glow-drift 15s ease-in-out infinite alternate; }
                        .login-ambient-2 { animation: login-glow-drift 19s ease-in-out infinite alternate-reverse; }
                    }
                `}</style>

                {/* Interactive tsParticles Background */}
                <Suspense fallback={null}>
                    <HeroParticles />
                </Suspense>

                {/* Light Ambient Glows */}
                <div
                    aria-hidden="true"
                    className="login-ambient-1 pointer-events-none absolute -right-24 -top-24 z-[1] h-96 w-96 rounded-full bg-blue-500/20 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="login-ambient-2 pointer-events-none absolute -bottom-24 -left-16 z-[1] h-80 w-80 rounded-full bg-amber-400/10 blur-3xl"
                />

                {/* Framed Login Card */}
                <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 mx-auto w-full max-w-[440px] rounded-2xl border border-white/15 border-t-white/25 bg-[#0C1D46]/85 p-6 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-9"
                >
                    {/* Mobile Brand Header */}
                    <div className="mb-7 flex items-center justify-between border-b border-white/10 pb-5 lg:hidden">
                        <div className="flex items-center gap-3">
                            <HimatekvaLogo className="h-9 w-9 shrink-0" />
                            <div>
                                <div className="font-display text-sm font-bold text-white">
                                    HIMATEKVA
                                </div>
                                <div className="text-xs text-slate-300">
                                    FKIP Univ. Sulawesi Barat
                                </div>
                            </div>
                        </div>
                        <Link
                            href="/"
                            className="text-xs font-semibold text-blue-300 hover:text-white"
                        >
                            Beranda
                        </Link>
                    </div>

                    <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-[30px]">
                        Masuk ke{' '}
                        <span className="font-serif-accent text-[1.12em] font-normal italic tracking-normal text-amber-300">
                            Portal
                        </span>
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-300">
                        Gunakan akun pengurus aktif HIMATEKVA periode {periodLabel}.
                    </p>

                    {status && (
                        <div
                            role="status"
                            className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200"
                        >
                            {status}
                        </div>
                    )}

                    {hasError && (
                        <motion.div
                            key={`alert-${errors.email ?? ''}-${errors.password ?? ''}`}
                            initial={{ x: 0 }}
                            animate={{ x: [0, -6, 6, -4, 4, 0] }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            role="alert"
                            className="mt-5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
                        >
                            Periksa kembali email atau kata sandi Anda.
                        </motion.div>
                    )}

                    <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-semibold text-slate-200"
                            >
                                Email Pengurus
                            </label>
                            <div className="relative mt-2">
                                <svg
                                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    autoComplete="username"
                                    autoFocus
                                    placeholder="sekum@himatekva.org"
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="block h-12 w-full rounded-xl border border-white/15 bg-[#07122E]/90 pl-10 pr-4 text-sm text-white caret-blue-300 placeholder:text-slate-400 transition-all duration-150 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35"
                                />
                            </div>
                            {errors.email && (
                                <motion.div
                                    key={`err-email-${errors.email}`}
                                    initial={{ x: 0 }}
                                    animate={{ x: [0, -6, 6, -4, 4, 0] }}
                                    transition={{ duration: 0.3, ease: 'easeOut' }}
                                >
                                    <InputError
                                        message={errors.email}
                                        className="mt-2 text-rose-300"
                                    />
                                </motion.div>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-semibold text-slate-200"
                                >
                                    Kata Sandi
                                </label>
                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-xs font-semibold text-blue-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                    >
                                        Lupa kata sandi?
                                    </Link>
                                )}
                            </div>
                            <div className="relative mt-2">
                                <svg
                                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    autoComplete="current-password"
                                    placeholder="Masukkan kata sandi"
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="block h-12 w-full rounded-xl border border-white/15 bg-[#07122E]/90 pl-10 pr-12 text-sm text-white caret-blue-300 placeholder:text-slate-400 transition-all duration-150 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35"
                                />
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.06 }}
                                    whileTap={{ scale: 0.88 }}
                                    transition={{ duration: 0.12 }}
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={
                                        showPassword
                                            ? 'Sembunyikan kata sandi'
                                            : 'Tampilkan kata sandi'
                                    }
                                    aria-pressed={showPassword}
                                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
                                >
                                    <EyeIcon hidden={!showPassword} />
                                </motion.button>
                            </div>
                            {errors.password && (
                                <motion.div
                                    key={`err-pw-${errors.password}`}
                                    initial={{ x: 0 }}
                                    animate={{ x: [0, -6, 6, -4, 4, 0] }}
                                    transition={{ duration: 0.3, ease: 'easeOut' }}
                                >
                                    <InputError
                                        message={errors.password}
                                        className="mt-2 text-rose-300"
                                    />
                                </motion.div>
                            )}
                        </div>

                        <motion.button
                            type="submit"
                            disabled={processing}
                            whileTap={{ scale: 0.98 }}
                            transition={{ duration: 0.12 }}
                            className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(37,99,235,0.75)] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1D46] disabled:cursor-not-allowed disabled:opacity-60"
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
                                        className="h-4 w-4 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1"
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
                        </motion.button>
                    </form>

                    <p className="mt-7 border-t border-white/10 pt-5 text-center text-xs leading-relaxed text-slate-300">
                        Ada kendala login? Hubungi Admin HIMATEKVA
                    </p>
                </motion.div>
            </main>

            <InstallPwaBanner />
        </div>
    );
}
