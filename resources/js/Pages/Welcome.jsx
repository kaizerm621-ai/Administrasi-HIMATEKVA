import HimatekvaLogo from '@/Components/HimatekvaLogo';
import { Head, Link } from '@inertiajs/react';

const CATEGORIES = [
    { code: 'A', name: 'Internal', detail: 'Surat internal himpunan' },
    { code: 'B', name: 'Eksternal', detail: 'Surat ke pihak luar' },
    { code: 'C', name: 'Tugas / Mandat', detail: 'Penugasan pengurus' },
    { code: 'D', name: 'Sertifikat', detail: 'Piagam & sertifikat' },
    { code: 'E', name: 'Keputusan / SK', detail: 'Surat keputusan resmi' },
];

export default function Welcome({ auth }) {
    return (
        <div className="flex min-h-screen flex-col bg-white">
            <Head title="Sistem Administrasi HIMATEKVA" />

            <header className="border-b border-slate-200/80 bg-white">
                <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 sm:px-10">
                    <div className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200/80">
                            <HimatekvaLogo className="h-8 w-8" />
                        </span>
                        <div>
                            <div className="text-[15px] font-extrabold tracking-[-0.025em] text-slate-900">
                                HIMATEKVA
                            </div>
                            <div className="text-[11px] font-medium text-slate-500">
                                FKIP Univ. Sulawesi Barat
                            </div>
                        </div>
                    </div>

                    <nav className="flex items-center gap-2">
                        {auth?.user ? (
                            <Link href={route('dashboard')} className="app-btn-primary">
                                Buka Dashboard
                            </Link>
                        ) : (
                            <Link href={route('login')} className="app-btn-primary">
                                Masuk ke Sistem
                            </Link>
                        )}
                    </nav>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-6 py-14 sm:px-10 lg:py-20">
                <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-6">
                        <h1 className="max-w-[560px] text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-900 sm:text-[52px]">
                            Administrasi persuratan &amp; arsip terpadu
                        </h1>
                        <p className="mt-6 max-w-[500px] text-base leading-relaxed text-slate-500">
                            Sistem internal pengurus HIMATEKVA untuk mengelola pengajuan,
                            pemeriksaan, penerbitan nomor agenda otomatis, dan pengarsipan
                            digital dalam satu jalur yang diaudit.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            {auth?.user ? (
                                <Link href={route('dashboard')} className="app-btn-primary h-11 px-5 text-sm">
                                    Buka Dashboard &rarr;
                                </Link>
                            ) : (
                                <Link href={route('login')} className="app-btn-primary h-11 px-5 text-sm">
                                    Masuk ke Sistem &rarr;
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-6">
                        <div className="app-card overflow-hidden">
                            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-5 py-3.5">
                                <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-slate-700">
                                    Kategori Agenda Surat
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    Nomor tidak dipakai ulang
                                </span>
                            </div>
                            <ul className="divide-y divide-slate-100">
                                {CATEGORIES.map((category) => (
                                    <li key={category.code} className="flex items-center gap-3.5 px-5 py-3">
                                        <span
                                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums ${
                                                category.code === 'A'
                                                    ? 'bg-[#2563EB] text-white'
                                                    : 'bg-slate-100 text-slate-700'
                                            }`}
                                        >
                                            {category.code}
                                        </span>
                                        <span className="w-[150px] shrink-0 text-xs font-bold text-slate-900">
                                            {category.name}
                                        </span>
                                        <span className="min-w-0 flex-1 truncate text-xs text-slate-500">
                                            {category.detail}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="border-t border-slate-200/80 bg-[#0F2357] px-6 py-6 text-xs font-medium text-slate-300 sm:px-10">
                <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2">
                    <span>&copy; HIMATEKVA · Sistem Administrasi Persuratan &amp; Arsip</span>
                    <span>Akses dibatasi untuk pengurus aktif</span>
                </div>
            </footer>
        </div>
    );
}
