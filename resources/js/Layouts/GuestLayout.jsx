import HimatekvaLogo from '@/Components/HimatekvaLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0F2357] px-4 py-10">
            <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                }}
                aria-hidden="true"
            />

            <Link
                href="/"
                className="login-rise relative mb-6 flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white p-1.5">
                    <HimatekvaLogo className="h-full w-full" />
                </span>
                <span className="min-w-0">
                    <span className="block text-[17px] font-extrabold tracking-[-0.025em] text-white">
                        HIMATEKVA
                    </span>
                    <span className="block text-xs font-medium text-slate-300">
                        FKIP Univ. Sulawesi Barat
                    </span>
                </span>
            </Link>

            <div className="login-rise relative w-full max-w-[420px] rounded-xl border border-slate-200/90 bg-white p-6 shadow-[0_24px_60px_-24px_rgba(3,10,26,0.7)] sm:p-8">
                {children}
            </div>

            <p className="relative mt-6 text-xs font-medium text-slate-300">
                &copy; HIMATEKVA · Sistem Administrasi Persuratan &amp; Arsip
            </p>
        </div>
    );
}
