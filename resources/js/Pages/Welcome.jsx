import HimatekvaLogo from '@/Components/HimatekvaLogo';
import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const NAV_LINKS = [
    { label: 'Beranda', href: '#beranda' },
    { label: 'Tentang', href: '#tentang' },
    { label: 'Struktur', href: '#struktur' },
    { label: 'Layanan', href: '#layanan' },
];

const BIDANG_LIST = [
    {
        name: 'Bidang Akademik',
        koordinator: 'Ummi Rufaidah Hamka',
        role: 'Menggerakkan kajian ilmiah, literasi teknologi pendidikan, diskusi akademik, dan peningkatan prestasi keilmuan mahasiswa.',
        focus: 'Kajian Ilmiah & Riset Vokasi',
        span: 'lg:col-span-6',
        featured: true,
    },
    {
        name: 'Pengembangan Sumber Daya Mahasiswa (PSDM)',
        koordinator: 'Ardiansyah',
        role: 'Membentuk karakter kader, kepemimpinan organisasi, serta pelatihan kompetensi vokasional yang berkesinambungan.',
        focus: 'Kaderisasi & Kepemimpinan',
        span: 'lg:col-span-6',
        featured: true,
    },
    {
        name: 'Hubungan Masyarakat',
        koordinator: 'Satriani',
        role: 'Membangun jejaring kemitraan strategis dengan lembaga internal kampus, instansi eksternal, dan masyarakat luas.',
        focus: 'Kemitraan & Relasi Publik',
        span: 'lg:col-span-4',
    },
    {
        name: 'Kewirausahaan',
        koordinator: 'Tendriani',
        role: 'Mendorong kemandirian ekonomi organisasi melalui inkubasi usaha kreatif, produk teknologi, dan kemitraan niaga mahasiswa.',
        focus: 'Inkubasi Usaha & Kreatif',
        span: 'lg:col-span-4',
    },
    {
        name: 'Minat dan Bakat',
        koordinator: 'Masnur',
        role: 'Mewadahi potensi seni, olahraga, dan kreativitas mahasiswa Pendidikan Teknologi dan Vokasi agar berprestasi.',
        focus: 'Seni, Olahraga & Talenta',
        span: 'lg:col-span-4',
    },
    {
        name: 'Pengabdian Masyarakat',
        koordinator: 'Elam Sa\'dari',
        role: 'Menghadirkan kontribusi nyata ke masyarakat melalui program edukasi teknologi terapan dan aksi sosial kemasyarakatan.',
        focus: 'Edukasi Teknologi Terapan',
        span: 'lg:col-span-6',
    },
    {
        name: 'Komunikasi dan Informasi',
        koordinator: 'Afdal',
        role: 'Mengelola media publikasi digital, dokumentasi kegiatan, serta pusat informasi resmi HIMATEKVA.',
        focus: 'Media Digital & Dokumentasi',
        span: 'lg:col-span-6',
    },
];

const DIGITAL_SERVICES = [
    {
        id: 'persuratan',
        title: 'Persuratan Otomatis',
        description:
            'Penomoran agenda kode A–E terstruktur, pembuatan dokumen .docx otomatis, dan alur pemeriksaan terpusat.',
        previewTitle: 'Nomor Agenda Terbit Otomatis',
        previewCode: 'A.046/PELANTIKAN/HIMATEKVA/FKIP-UNSULBAR/X/2026',
        previewMeta: 'Template .docx resmi terisi otomatis & tersimpan ke Google Drive privat.',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        ),
    },
    {
        id: 'arsip',
        title: 'Arsip Digital',
        description:
            'Penyimpanan privat lintas periode untuk surat keluar, surat masuk, notulensi, proposal, dan LPJ dengan log audit.',
        previewTitle: 'Repositori Arsip Terklasifikasi',
        previewCode: 'Umum · Unit · Keuangan · Terbatas',
        previewMeta: 'Setiap pratinjau dan unduhan berkas tercatat otomatis dalam Log Aktivitas.',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
        ),
    },
    {
        id: 'sertifikat',
        title: 'Sertifikat Otomatis',
        description:
            'Penerbitan sertifikat kegiatan berkode resmi D dengan format seragam untuk peserta, panitia, dan pemateri.',
        previewTitle: 'Penomoran Kolektif Kode D',
        previewCode: 'D.012/WORKSHOP/HIMATEKVA/FKIP-UNSULBAR/X/2026',
        previewMeta: 'Desain latar resmi seragam dengan nomor agenda yang tercatat di Buku Agenda.',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
        ),
    },
    {
        id: 'struktur',
        title: 'Transparansi Struktur',
        description:
            'Dokumentasi resmi susunan BPH Inti, 7 Bidang, dan MPK sesuai SK Dekan FKIP UNSULBAR yang siap cetak.',
        previewTitle: 'Susunan Pengurus & MPK Resmi',
        previewCode: 'SK: 169/UN55.F8/HK.03.01/2026',
        previewMeta: 'Hierarki Pembina, BPH Inti, 7 Bidang, dan 11 MPK siap ekspor PDF A4 Landscape.',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
    },
];

export default function Welcome({ auth }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [copiedSk, setCopiedSk] = useState(false);
    const [activeServiceId, setActiveServiceId] = useState(DIGITAL_SERVICES[0].id);

    const isAuthenticated = Boolean(auth?.user);
    const activeService =
        DIGITAL_SERVICES.find((s) => s.id === activeServiceId) ?? DIGITAL_SERVICES[0];

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleCopySk = () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText('169/UN55.F8/HK.03.01/2026');
            setCopiedSk(true);
            setTimeout(() => setCopiedSk(false), 1800);
        }
    };

    const handleSmoothAnchor = (e, href) => {
        if (!href?.startsWith('#')) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        setMobileMenuOpen(false);
        const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'start',
        });
        if (typeof window !== 'undefined' && window.history?.replaceState) {
            window.history.replaceState(null, '', href);
        }
    };

    return (
        <div className="min-h-screen scroll-smooth bg-[#F8FAFC] font-editorial text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
            <Head title="HIMATEKVA — Himpunan Mahasiswa Pendidikan Teknologi & Vokasi FKIP UNSULBAR" />

            <style>{`
                @keyframes hero-enter {
                    from {
                        opacity: 0;
                        transform: translateY(14px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @media (prefers-reduced-motion: no-preference) {
                    .hero-seq-1 {
                        animation: hero-enter 600ms cubic-bezier(0.16, 1, 0.3, 1) both;
                    }
                    .hero-seq-2 {
                        animation: hero-enter 600ms cubic-bezier(0.16, 1, 0.3, 1) 90ms both;
                    }
                    .hero-seq-3 {
                        animation: hero-enter 600ms cubic-bezier(0.16, 1, 0.3, 1) 180ms both;
                    }
                    .hero-seq-card {
                        animation: hero-enter 700ms cubic-bezier(0.16, 1, 0.3, 1) 140ms both;
                    }
                }
            `}</style>

            {/* 1. Navbar Publik */}
            <header
                className={`sticky top-0 z-40 transition-all duration-200 ${
                    scrolled
                        ? 'border-b border-slate-200/90 bg-white/95 shadow-[0_6px_24px_-16px_rgba(10,22,51,0.18)] backdrop-blur-md'
                        : 'border-b border-slate-200/60 bg-white/90 backdrop-blur-sm'
                }`}
            >
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <a
                        href="#beranda"
                        onClick={(e) => handleSmoothAnchor(e, '#beranda')}
                        className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                    >
                        <HimatekvaLogo className="h-10 w-10 shrink-0" />
                        <div>
                            <span className="block font-display text-base font-bold tracking-[-0.02em] text-slate-900">
                                HIMATEKVA
                            </span>
                            <span className="block text-xs font-medium text-slate-600">
                                FKIP Univ. Sulawesi Barat
                            </span>
                        </div>
                    </a>

                    <nav aria-label="Navigasi publik" className="hidden items-center gap-7 md:flex">
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={(e) => handleSmoothAnchor(e, item.href)}
                                className="rounded-md px-1.5 py-1 text-sm font-medium text-slate-600 transition-colors hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href={isAuthenticated ? route('dashboard') : route('login')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 sm:min-h-0 sm:h-10"
                        >
                            {isAuthenticated ? 'Buka Dashboard' : 'Masuk Sistem'}
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label="Buka menu navigasi"
                            aria-expanded={mobileMenuOpen}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 md:hidden"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                {mobileMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {mobileMenuOpen && (
                    <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
                        <div className="flex flex-col gap-1">
                            {NAV_LINKS.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => handleSmoothAnchor(e, item.href)}
                                    className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </header>

            <main>
                {/* 2. Hero Section */}
                <section
                    id="beranda"
                    className="relative scroll-mt-16 overflow-hidden bg-[#0A1633] text-white"
                >
                    {/* Ambient spotlight + subtle circuit trace geometry echoing HIMATEKVA emblem */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                            backgroundImage:
                                'radial-gradient(ellipse 75% 60% at 80% 18%, rgba(37, 99, 235, 0.28), transparent 68%), radial-gradient(ellipse 45% 45% at 15% 88%, rgba(245, 158, 11, 0.08), transparent 70%)',
                        }}
                    />
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 600 400"
                        fill="none"
                        className="pointer-events-none absolute -right-24 -top-12 h-[420px] w-[620px] text-blue-400/10"
                    >
                        <path d="M80 60H240L290 110H520" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M120 140H310L360 190H560" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M40 230H220L270 280H490" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="240" cy="60" r="4" fill="currentColor" />
                        <circle cx="310" cy="140" r="4" fill="currentColor" />
                        <circle cx="220" cy="230" r="4" fill="currentColor" />
                    </svg>

                    <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
                        <div className="lg:col-span-7">
                            <h1 className="hero-seq-1 max-w-2xl font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[56px]">
                                Rumah Kolaborasi Mahasiswa Pendidikan Teknologi &amp; Vokasi
                            </h1>
                            <p className="hero-seq-2 mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                                Himpunan Mahasiswa Jurusan Pendidikan Teknologi dan Vokasi, Fakultas Keguruan dan Ilmu Pendidikan, Universitas Sulawesi Barat — menggerakkan inovasi akademik, kaderisasi vokasional, dan tata kelola organisasi modern.
                            </p>

                            <div className="hero-seq-3 mt-8 flex flex-wrap items-center gap-3.5">
                                <Link
                                    href={isAuthenticated ? route('dashboard') : route('login')}
                                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(37,99,235,0.75)] transition-colors duration-200 hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                >
                                    <span>Masuk ke Portal Administrasi</span>
                                    <svg
                                        className="h-4 w-4 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                </Link>

                                <a
                                    href={isAuthenticated ? route('struktur-organisasi.index') : '#struktur'}
                                    onClick={(e) => {
                                        if (!isAuthenticated) handleSmoothAnchor(e, '#struktur');
                                    }}
                                    className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                >
                                    Lihat Struktur Pengurus
                                </a>
                            </div>
                        </div>

                        {/* Right Editorial Identity Card */}
                        <div className="hero-seq-card lg:col-span-5">
                            <div className="rounded-2xl border border-white/15 bg-[#0F204A]/90 p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] backdrop-blur-sm sm:p-7">
                                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                                    <div className="flex items-center gap-3">
                                        <HimatekvaLogo className="h-11 w-11 shrink-0" />
                                        <div>
                                            <div className="font-display text-sm font-bold text-white">
                                                Kepengurusan Periode 2026–2027
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-300">
                                                FKIP Universitas Sulawesi Barat
                                            </div>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                        Aktif
                                    </span>
                                </div>

                                <dl className="mt-5 space-y-3.5 text-sm">
                                    <div className="flex items-baseline justify-between gap-4">
                                        <dt className="text-slate-300">Ketua Umum</dt>
                                        <dd className="text-right font-semibold text-white">Aksanuddin</dd>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-4">
                                        <dt className="text-slate-300">Wakil Ketua</dt>
                                        <dd className="text-right font-semibold text-white">Muhammad Laihim Insan</dd>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-4">
                                        <dt className="text-slate-300">Sekretaris</dt>
                                        <dd className="text-right font-semibold text-white">Agussalim</dd>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-4">
                                        <dt className="text-slate-300">Bendahara</dt>
                                        <dd className="text-right font-semibold text-white">Farhiah Nailul Authar</dd>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-3.5">
                                        <dt className="text-slate-300">Ketua MPK</dt>
                                        <dd className="text-right font-semibold text-amber-300">Sultan Al Faresi</dd>
                                    </div>
                                </dl>

                                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0A1633]/80 px-4 py-3">
                                    <div className="min-w-0">
                                        <div className="text-xs text-slate-300">Dasar Penetapan Resmi</div>
                                        <div className="mt-0.5 truncate font-mono text-xs font-medium text-blue-300">
                                            SK: 169/UN55.F8/HK.03.01/2026
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCopySk}
                                        className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                    >
                                        {copiedSk ? 'Tersalin' : 'Salin SK'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Ringkasan Identitas & Angka Nyata */}
                <section id="tentang" className="scroll-mt-16 border-b border-slate-200 bg-white">
                    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
                        <div className="grid grid-cols-2 divide-slate-200 sm:grid-cols-4 lg:grid-cols-6 lg:divide-x">
                            <div className="py-3 pr-4">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Periode Bakti
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums">
                                    2026–2027
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    09 Okt 2026 – Des 2027
                                </div>
                            </div>

                            <div className="py-3 pl-4 sm:px-6">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Bidang Kerja
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-[#2563EB] tabular-nums">
                                    7 Bidang
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    Unit strategis himpunan
                                </div>
                            </div>

                            <div className="py-3 pr-4 sm:px-6">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Pengurus Harian
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums">
                                    46 Pengurus
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    BPH Inti &amp; anggota bidang
                                </div>
                            </div>

                            <div className="py-3 pl-4 sm:px-6">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Pengawas &amp; Konsultasi
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums">
                                    11 MPK
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    Ketua &amp; anggota MPK
                                </div>
                            </div>

                            <div className="col-span-2 border-t border-slate-200 pt-4 sm:col-span-4 lg:col-span-2 lg:border-t-0 lg:pl-6 lg:pt-3">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    SK Dekan FKIP UNSULBAR
                                </div>
                                <div className="mt-1.5 font-mono text-base font-bold text-slate-900">
                                    169/UN55.F8/HK.03.01/2026
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    Ditetapkan resmi di Majene, 09 Oktober 2026
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 4. 7 Bidang Kerja */}
                <section id="struktur" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div className="max-w-2xl">
                            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-3xl">
                                Tujuh Bidang Kerja HIMATEKVA
                            </h2>
                            <p className="mt-2.5 text-base text-slate-600">
                                Setiap bidang mengemban mandat program kerja terukur untuk pengembangan akademik, vokasi, kewirausahaan, serta pengabdian mahasiswa.
                            </p>
                        </div>

                        {isAuthenticated && (
                            <Link
                                href={route('struktur-organisasi.index')}
                                className="group inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                            >
                                <span>Buka Bagan Lengkap</span>
                                <span
                                    aria-hidden="true"
                                    className="motion-safe:transition-transform motion-safe:duration-150 group-hover:translate-x-0.5"
                                >
                                    &rarr;
                                </span>
                            </Link>
                        )}
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
                        {BIDANG_LIST.map((bidang) => (
                            <div
                                key={bidang.name}
                                className={`group ${bidang.span} ${
                                    bidang.name === 'Komunikasi dan Informasi' ? 'md:col-span-2 lg:col-span-6' : ''
                                }`}
                            >
                                <div
                                    className={`flex h-full flex-col justify-between rounded-2xl border p-6 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:-translate-y-1 group-hover:shadow-[0_14px_30px_-18px_rgba(10,22,51,0.22)] ${
                                        bidang.featured
                                            ? 'border-blue-200/80 bg-white group-hover:border-blue-300'
                                            : 'border-slate-200 bg-white group-hover:border-slate-300'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors group-hover:bg-blue-50 group-hover:text-[#2563EB]">
                                                {bidang.focus}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.015em] text-slate-900">
                                            {bidang.name}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {bidang.role}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                                        <span className="text-slate-500">Koordinator</span>
                                        <span className="font-semibold text-slate-900">
                                            {bidang.koordinator}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 5. Sorotan Layanan Sistem Digital (Interactive Showcase) */}
                <section id="layanan" className="scroll-mt-16 border-t border-slate-200 bg-white">
                    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                            <div className="lg:col-span-5">
                                <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-3xl">
                                    Tata Kelola Administrasi Digital Terpadu
                                </h2>
                                <p className="mt-3 text-base leading-relaxed text-slate-600">
                                    HIMATEKVA mengelola persuratan, pengarsipan, dan dokumentasi kelembagaan dalam satu sistem internal yang tertib, aman, dan diaudit lintas periode kepengurusan.
                                </p>

                                {/* Interactive Service Selector */}
                                <div className="mt-7 space-y-2">
                                    {DIGITAL_SERVICES.map((service) => {
                                        const isActive = service.id === activeService.id;
                                        return (
                                            <button
                                                key={service.id}
                                                type="button"
                                                onClick={() => setActiveServiceId(service.id)}
                                                onMouseEnter={() => setActiveServiceId(service.id)}
                                                className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                                                    isActive
                                                        ? 'border-blue-200 bg-[#EFF6FF]/70 shadow-sm'
                                                        : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                                                }`}
                                            >
                                                <div
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                                        isActive
                                                            ? 'bg-[#2563EB] text-white'
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {service.icon}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-display text-sm font-bold text-slate-900">
                                                        {service.title}
                                                    </div>
                                                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                        {service.description}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Live Architectural Preview Panel */}
                            <div className="lg:col-span-7 lg:sticky lg:top-24">
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0A1633] p-6 text-white shadow-[0_24px_60px_-28px_rgba(10,22,51,0.45)] sm:p-8">
                                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                                                {activeService.icon}
                                            </span>
                                            <span className="font-display text-sm font-bold text-white">
                                                {activeService.title}
                                            </span>
                                        </div>
                                        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                                            Portal Internal
                                        </span>
                                    </div>

                                    <div className="mt-6 rounded-xl border border-white/10 bg-[#0F204A] p-5">
                                        <div className="text-xs font-medium text-slate-300">
                                            {activeService.previewTitle}
                                        </div>
                                        <div className="mt-2 break-words font-mono text-sm font-semibold text-blue-300 sm:text-base">
                                            {activeService.previewCode}
                                        </div>
                                        <p className="mt-3 text-sm leading-relaxed text-slate-300">
                                            {activeService.previewMeta}
                                        </p>
                                    </div>

                                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                                        <span className="text-xs text-slate-300">
                                            Terintegrasi dengan Google Drive privat &amp; Buku Agenda resmi.
                                        </span>
                                        <Link
                                            href={isAuthenticated ? route('dashboard') : route('login')}
                                            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                        >
                                            {isAuthenticated ? 'Buka Dashboard' : 'Akses Sistem Pengurus'}
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* 6. Footer */}
            <footer className="bg-[#060D1F] text-slate-300">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-start">
                        <div className="max-w-sm">
                            <div className="flex items-center gap-3">
                                <HimatekvaLogo className="h-10 w-10 shrink-0" />
                                <div>
                                    <div className="font-display text-base font-bold tracking-[-0.015em] text-white">
                                        HIMATEKVA
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        Pendidikan Teknologi dan Vokasi
                                    </div>
                                </div>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-slate-400">
                                Fakultas Keguruan dan Ilmu Pendidikan, Universitas Sulawesi Barat.
                                <br />
                                Jl. Prof. Dr. Baharuddin Lopa, S.H., Talumung, Majene, Sulawesi Barat.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                            {NAV_LINKS.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => handleSmoothAnchor(e, item.href)}
                                    className="rounded py-1 text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                >
                                    {item.label}
                                </a>
                            ))}
                            <Link
                                href={isAuthenticated ? route('dashboard') : route('login')}
                                className="rounded py-1 font-semibold text-blue-400 transition-colors hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                            >
                                {isAuthenticated ? 'Dashboard' : 'Masuk Sistem'}
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col items-start justify-between gap-2 text-xs text-slate-400 sm:flex-row sm:items-center">
                        <p>&copy; 2026–2027 HIMATEKVA FKIP-UNSULBAR. Seluruh hak cipta dilindungi.</p>
                        <p className="font-mono text-slate-400">
                            SK: 169/UN55.F8/HK.03.01/2026
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
