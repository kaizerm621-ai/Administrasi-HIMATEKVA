import HimatekvaLogo from '@/Components/HimatekvaLogo';
import { Head, Link } from '@inertiajs/react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const HeroParticles = lazy(() => import('@/Components/HeroParticles'));

// ============================================================================
// PENGATURAN WARNA HERO SECTION (Ubah seluruh skema warna Hero dari sini)
// ============================================================================
const HERO_THEME = {
    // Latar belakang utama Hero (gradasi 3 titik: kiri-atas -> tengah -> kanan-bawah)
    bgGradient: 'linear-gradient(135deg, #07122E 0%, #0A1940 50%, #0E245C 100%)',
    // Warna cahaya spotlight yang mengikuti kursor mouse (biru + kuning emas)
    spotlightPrimaryRgba: 'rgba(37, 99, 235, 0.22)',
    spotlightSecondaryRgba: 'rgba(234, 179, 8, 0.06)',
    // Cahaya ambient blob yang melayang pelan di belakang Hero
    ambientBlobPrimary: 'rgba(59, 130, 246, 0.25)',
    ambientBlobSecondary: 'rgba(99, 102, 241, 0.20)',
    // Teks sorotan "Pendidikan Teknologi" pada headline Hero
    headlineAccent: '#FCD34D',
    // Tombol CTA utama ("Masuk ke Portal Administrasi")
    ctaPrimaryBg: '#2563EB',
    ctaPrimaryHoverBg: '#1D4ED8',
    ctaPrimaryText: '#FFFFFF',
    ctaPrimaryShadow: '0 14px 30px -10px rgba(37, 99, 235, 0.8)',
    // Tombol CTA sekunder ("Lihat Struktur Pengurus")
    ctaSecondaryBg: 'rgba(255, 255, 255, 0.05)',
    ctaSecondaryBorder: 'rgba(255, 255, 255, 0.25)',
    ctaSecondaryText: '#FFFFFF',
    // Card Dewan Pengurus Inti di sisi kanan Hero
    cardBg: 'rgba(12, 29, 70, 0.90)',
    cardBorder: 'rgba(255, 255, 255, 0.15)',
    cardTopHighlight: 'rgba(255, 255, 255, 0.25)',
    cardBadgeBg: 'rgba(251, 191, 36, 0.15)',
    cardBadgeText: '#FCD34D',
    cardInitialsBg: 'rgba(59, 130, 246, 0.20)',
    cardInitialsText: '#93C5FD',
    cardMpkBg: 'rgba(251, 191, 36, 0.08)',
    cardMpkBorder: 'rgba(251, 191, 36, 0.25)',
    cardMpkText: '#FCD34D',
    cardSkBoxBg: 'rgba(7, 18, 46, 0.90)',
    cardSkText: '#93C5FD',
    // Warna jalur PCB & denyut cahaya (CircuitTracesCanvas)
    circuit: {
        baseLine: 'rgba(148, 163, 184, 0.13)', // Garis dasar redup
        basePadStroke: 'rgba(148, 163, 184, 0.22)', // Cincin simpul dasar
        basePadFill: 'rgba(148, 163, 184, 0.28)', // Titik tengah simpul dasar
        primaryRgb: '59, 130, 246', // RGB jalur & pulse utama
        secondaryRgb: '234, 179, 8', // RGB jalur & pulse aksen
    },
};

// Palet aksen yang berganti otomatis setiap 5 detik di Hero Section
const HERO_ACCENT_PALETTES = [
    {
        name: 'Biru Royal',
        text: '#60A5FA',
        badgeBg: 'rgba(59, 130, 246, 0.18)',
        dotColor: '#60A5FA',
        rgb: '59, 130, 246',
        secondaryRgb: '234, 179, 8',
    },
    {
        name: 'Kuning Emas',
        text: '#FCD34D',
        badgeBg: 'rgba(251, 191, 36, 0.16)',
        dotColor: '#FBBF24',
        rgb: '234, 179, 8',
        secondaryRgb: '59, 130, 246',
    },
    {
        name: 'Cyan Tech',
        text: '#22D3EE',
        badgeBg: 'rgba(6, 182, 212, 0.18)',
        dotColor: '#22D3EE',
        rgb: '6, 182, 212',
        secondaryRgb: '99, 102, 241',
    },
    {
        name: 'Indigo',
        text: '#818CF8',
        badgeBg: 'rgba(99, 102, 241, 0.20)',
        dotColor: '#818CF8',
        rgb: '99, 102, 241',
        secondaryRgb: '6, 182, 212',
    },
];

const NAV_LINKS = [
    { id: 'beranda', label: 'Beranda', href: '#beranda' },
    { id: 'tentang', label: 'Tentang', href: '#tentang' },
    { id: 'struktur', label: 'Struktur', href: '#struktur' },
    { id: 'layanan', label: 'Layanan', href: '#layanan' },
];

const BIDANG_LIST = [
    {
        name: 'Bidang Akademik',
        koordinator: 'Ummi Rufaidah Hamka',
        initials: 'UR',
        role: 'Menggerakkan kajian ilmiah, literasi teknologi pendidikan, diskusi akademik, dan peningkatan prestasi keilmuan mahasiswa.',
        focus: 'Kajian Ilmiah & Riset Vokasi',
        membersCount: '6 Pengurus',
        tint: 'bg-blue-50 text-[#2563EB] border-blue-200/70',
        featured: true,
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
        ),
    },
    {
        name: 'Pengembangan Sumber Daya Mahasiswa (PSDM)',
        koordinator: 'Ardiansyah',
        initials: 'AR',
        role: 'Membentuk karakter kader, kepemimpinan organisasi, serta pelatihan kompetensi vokasional yang berkesinambungan.',
        focus: 'Kaderisasi & Kepemimpinan',
        membersCount: '7 Pengurus',
        tint: 'bg-amber-50 text-amber-700 border-amber-200/70',
        featured: true,
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
    },
    {
        name: 'Hubungan Masyarakat',
        koordinator: 'Satriani',
        initials: 'ST',
        role: 'Membangun jejaring kemitraan strategis dengan lembaga internal kampus, instansi eksternal, dan masyarakat luas.',
        focus: 'Kemitraan & Relasi Publik',
        membersCount: '5 Pengurus',
        tint: 'bg-sky-50 text-sky-700 border-sky-200/70',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
        ),
    },
    {
        name: 'Kewirausahaan',
        koordinator: 'Tendriani',
        initials: 'TD',
        role: 'Mendorong kemandirian ekonomi organisasi melalui inkubasi usaha kreatif, produk teknologi, dan kemitraan niaga mahasiswa.',
        focus: 'Inkubasi Usaha & Kreatif',
        membersCount: '6 Pengurus',
        tint: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
        ),
    },
    {
        name: 'Minat dan Bakat',
        koordinator: 'Masnur',
        initials: 'MS',
        role: 'Mewadahi potensi seni, olahraga, dan kreativitas mahasiswa Pendidikan Teknologi dan Vokasi agar berprestasi.',
        focus: 'Seni, Olahraga & Talenta',
        membersCount: '6 Pengurus',
        tint: 'bg-violet-50 text-violet-700 border-violet-200/70',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
        ),
    },
    {
        name: 'Pengabdian Masyarakat',
        koordinator: 'Elam Sa\'dari',
        initials: 'ES',
        role: 'Menghadirkan kontribusi nyata ke masyarakat melalui program edukasi teknologi terapan dan aksi sosial kemasyarakatan.',
        focus: 'Edukasi Teknologi Terapan',
        membersCount: '6 Pengurus',
        tint: 'bg-rose-50 text-rose-700 border-rose-200/70',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
        ),
    },
    {
        name: 'Komunikasi dan Informasi',
        koordinator: 'Afdal',
        initials: 'AF',
        role: 'Mengelola media publikasi digital, dokumentasi kegiatan, serta pusat informasi resmi HIMATEKVA.',
        focus: 'Media Digital & Dokumentasi',
        membersCount: '5 Pengurus',
        tint: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
        ),
    },
];

const DIGITAL_SERVICES = [
    {
        id: 'persuratan',
        title: 'Persuratan Otomatis',
        description:
            'Penomoran agenda kode A–E terstruktur, pembuatan dokumen .docx otomatis, dan alur pemeriksaan terpusat.',
        routeLabel: '/persuratan/buat-surat',
        statusLabel: 'Otomatisasi .DOCX',
        previewTitle: 'Nomor Agenda Terbit Otomatis',
        previewCode: 'A.046/PELANTIKAN/HIMATEKVA/FKIP-UNSULBAR/X/2026',
        previewMeta: 'Template .docx resmi terisi otomatis & tersimpan ke Google Drive privat.',
        highlights: ['Kode Agenda A–E', 'Bebas Duplikasi', 'Sinkron Buku Agenda'],
        sampleRows: [
            { label: 'Undangan Pelantikan Pengurus', tag: 'Bernomor', tagStyle: 'bg-blue-500/20 text-blue-300' },
            { label: 'Permohonan Peminjaman Aula', tag: 'Diarsipkan', tagStyle: 'bg-emerald-500/20 text-emerald-300' },
        ],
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
        routeLabel: '/arsip-digital',
        statusLabel: 'Penyimpanan Privat',
        previewTitle: 'Repositori Arsip Terklasifikasi',
        previewCode: 'Umum · Unit · Keuangan · Terbatas',
        previewMeta: 'Setiap pratinjau dan unduhan berkas tercatat otomatis dalam Log Aktivitas.',
        highlights: ['Pratinjau Langsung', 'Klasifikasi Akses', 'Jejak Audit Lengkap'],
        sampleRows: [
            { label: 'LPJ Kegiatan Pelantikan 2026.pdf', tag: 'Keuangan', tagStyle: 'bg-amber-500/20 text-amber-300' },
            { label: 'Notulensi Rapat Kerja I.docx', tag: 'Unit', tagStyle: 'bg-sky-500/20 text-sky-300' },
        ],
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
        routeLabel: '/persuratan/folder/D',
        statusLabel: 'Kode Resmi D',
        previewTitle: 'Penomoran Kolektif Kode D',
        previewCode: 'D.012/WORKSHOP/HIMATEKVA/FKIP-UNSULBAR/X/2026',
        previewMeta: 'Desain latar resmi seragam dengan nomor agenda yang tercatat di Buku Agenda.',
        highlights: ['Template Resmi', 'Penomoran Kolektif', 'Siap Unduh'],
        sampleRows: [
            { label: 'Sertifikat Peserta Workshop Vokasi', tag: 'Kode D', tagStyle: 'bg-amber-500/20 text-amber-300' },
            { label: 'Sertifikat Panitia Pelaksana', tag: 'Tersimpan', tagStyle: 'bg-emerald-500/20 text-emerald-300' },
        ],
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
        routeLabel: '/struktur-organisasi',
        statusLabel: 'SK Dekan 169',
        previewTitle: 'Susunan Pengurus & MPK Resmi',
        previewCode: 'SK: 169/UN55.F8/HK.03.01/2026',
        previewMeta: 'Hierarki Pembina, BPH Inti, 7 Bidang, dan 11 MPK siap ekspor PDF A4 Landscape.',
        highlights: ['46 Pengurus Aktif', '11 Anggota MPK', 'Cetak A4 Landscape'],
        sampleRows: [
            { label: 'BPH Inti & 7 Bidang Kerja', tag: '46 Orang', tagStyle: 'bg-blue-500/20 text-blue-300' },
            { label: 'Majelis Pengawas & Konsultasi', tag: '11 Orang', tagStyle: 'bg-amber-500/20 text-amber-300' },
        ],
        icon: (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
    },
];

const MARQUEE_ITEMS = [
    'Persuratan Otomatis',
    'Arsip Digital',
    'Sertifikat Kode D',
    '7 Bidang Kerja',
    'SK No. 169/UN55.F8/HK.03.01/2026',
    'FKIP Universitas Sulawesi Barat',
];

const EASE_OUT = [0.16, 1, 0.3, 1];

const staggerContainerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

const fadeUpItemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: EASE_OUT },
    },
};

const SECTION_VIEWPORT = { once: true, amount: 0.15 };

function BidangSpotlightCard({ bidang, featured = false, shouldReduceMotion = false }) {
    const handleMouseMove = (e) => {
        if (shouldReduceMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    };

    return (
        <div
            onMouseMove={handleMouseMove}
            className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/60 shadow-[0_10px_28px_-20px_rgba(37,99,235,0.12)] transition-all duration-150 ease-out hover:border-blue-300 hover:shadow-[0_16px_32px_-20px_rgba(59,130,246,0.22)] motion-safe:group-hover:-translate-y-0.5 ${
                featured ? 'p-6 sm:p-7' : 'p-6'
            }`}
        >
            {!shouldReduceMotion && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:hidden"
                    style={{
                        background:
                            'radial-gradient(380px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(59, 130, 246, 0.14), rgba(234, 179, 8, 0.08) 45%, transparent 75%)',
                    }}
                />
            )}

            <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                    <div
                        className={`flex items-center justify-center rounded-xl bg-blue-100/80 text-blue-600 ${
                            featured ? 'h-11 w-11' : 'h-10 w-10'
                        }`}
                    >
                        {bidang.icon}
                    </div>
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full bg-blue-100 font-semibold text-blue-700 tabular-nums ${
                            featured ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs'
                        }`}
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" aria-hidden="true" />
                        {bidang.membersCount}
                    </span>
                </div>

                <div className="mt-4">
                    <span className="text-xs font-semibold text-blue-700">{bidang.focus}</span>
                    <h3
                        className={`mt-1 font-display font-bold text-slate-900 ${
                            featured ? 'text-xl tracking-[-0.02em]' : 'text-lg tracking-[-0.015em]'
                        }`}
                    >
                        {bidang.name}
                    </h3>
                </div>

                <p
                    className={`leading-relaxed text-slate-600 ${
                        featured ? 'mt-2.5 text-sm' : 'mt-2 text-sm'
                    }`}
                >
                    {bidang.role}
                </p>
            </div>

            {featured ? (
                <div className="relative z-10 mt-6 flex items-center justify-between border-t border-blue-100/80 pt-4">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 font-display text-xs font-bold text-white">
                            {bidang.initials}
                        </span>
                        <div>
                            <div className="text-xs text-slate-500">Koordinator Bidang</div>
                            <div className="font-display text-sm font-bold text-slate-900">
                                {bidang.koordinator}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="relative z-10 mt-5 flex items-center gap-2.5 border-t border-blue-100/80 pt-4">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 font-display text-xs font-bold text-white">
                        {bidang.initials}
                    </span>
                    <div className="min-w-0 text-xs">
                        <span className="text-slate-500">Koord: </span>
                        <span className="font-semibold text-slate-900">{bidang.koordinator}</span>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function Welcome({ auth }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeNav, setActiveNav] = useState('beranda');
    const [copiedSk, setCopiedSk] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [accentIndex, setAccentIndex] = useState(0);
    const shouldReduceMotion = useReducedMotion();

    const heroRef = useRef(null);
    const spotlightRef = useRef(null);
    const rafRef = useRef(null);

    const activeAccent = HERO_ACCENT_PALETTES[accentIndex] ?? HERO_ACCENT_PALETTES[0];

    useEffect(() => {
        if (typeof window === 'undefined' || shouldReduceMotion) {
            return undefined;
        }
        const timer = window.setInterval(() => {
            setAccentIndex((prev) => (prev + 1) % HERO_ACCENT_PALETTES.length);
        }, 5000);
        return () => window.clearInterval(timer);
    }, [shouldReduceMotion]);

    useEffect(() => {
        if (typeof window === 'undefined' || shouldReduceMotion) {
            return undefined;
        }
        const serviceTimer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % DIGITAL_SERVICES.length);
        }, 4000);
        return () => window.clearInterval(serviceTimer);
    }, [shouldReduceMotion]);

    useEffect(() => {
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    const handleHeroMouseMove = (e) => {
        if (typeof window === 'undefined') return;
        const heroEl = heroRef.current;
        if (!heroEl) return;

        if (
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            window.matchMedia('(pointer: coarse)').matches
        ) {
            return;
        }

        const rect = heroEl.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const spotEl = spotlightRef.current;
        if (!spotEl) return;

        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
            spotEl.style.backgroundImage = `radial-gradient(600px circle at ${x}px ${y}px, ${HERO_THEME.spotlightPrimaryRgba}, ${HERO_THEME.spotlightSecondaryRgba} 40%, transparent 70%)`;
        });
    };

    const isAuthenticated = Boolean(auth?.user);
    const activeService = DIGITAL_SERVICES[activeIndex] ?? DIGITAL_SERVICES[0];

    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 20);
            const scrollPos = window.scrollY + 140;
            for (let i = NAV_LINKS.length - 1; i >= 0; i -= 1) {
                const section = document.getElementById(NAV_LINKS[i].id);
                if (section && section.offsetTop <= scrollPos) {
                    setActiveNav(NAV_LINKS[i].id);
                    break;
                }
            }
        };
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

    const featuredBidang = BIDANG_LIST.filter((b) => b.featured);
    const otherBidang = BIDANG_LIST.filter((b) => !b.featured);

    return (
        <MotionConfig reducedMotion="user">
            <div className="min-h-screen bg-[#F8FAFC] font-editorial text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
                <Head title="HIMATEKVA — Himpunan Mahasiswa Pendidikan Teknologi & Vokasi FKIP UNSULBAR" />

                <style>{`
                    @keyframes float-slow {
                        0%, 100% {
                            transform: translateY(0px);
                        }
                        50% {
                            transform: translateY(-8px);
                        }
                    }
                    @keyframes ambient-drift {
                        0% {
                            transform: translate3d(0, 0, 0) scale(1);
                        }
                        50% {
                            transform: translate3d(24px, -16px, 0) scale(1.06);
                        }
                        100% {
                            transform: translate3d(-16px, 14px, 0) scale(0.98);
                        }
                    }
                    @keyframes marquee-scroll {
                        0% {
                            transform: translateX(0%);
                        }
                        100% {
                            transform: translateX(-50%);
                        }
                    }
                    @media (prefers-reduced-motion: no-preference) {
                        .animate-float-card {
                            animation: float-slow 5.2s ease-in-out infinite;
                        }
                        .animate-float-badge {
                            animation: float-slow 4.4s ease-in-out 0.6s infinite;
                        }
                        .animate-ambient-blob {
                            animation: ambient-drift 14s ease-in-out infinite alternate;
                        }
                        .animate-ambient-blob-reverse {
                            animation: ambient-drift 18s ease-in-out infinite alternate-reverse;
                        }
                        .animate-marquee {
                            animation: marquee-scroll 30s linear infinite;
                        }
                        .marquee-group:hover .animate-marquee {
                            animation-play-state: paused;
                        }
                    }
                `}</style>

            {/* 1. Navbar Publik */}
            <header
                className={`sticky top-0 z-40 transition-all duration-200 ${
                    scrolled
                        ? 'border-b border-slate-200/90 bg-white/95 shadow-[0_8px_28px_-18px_rgba(10,22,51,0.22)] backdrop-blur-md'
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

                    <nav aria-label="Navigasi publik" className="hidden items-center gap-1.5 md:flex">
                        {NAV_LINKS.map((item) => {
                            const isCurrent = activeNav === item.id;
                            return (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => handleSmoothAnchor(e, item.href)}
                                    className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                                        isCurrent
                                            ? 'font-semibold text-[#2563EB]'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    {isCurrent && (
                                        <motion.span
                                            layoutId="landing-nav-pill"
                                            transition={{ duration: 0.2, ease: EASE_OUT }}
                                            className="absolute inset-0 rounded-lg bg-blue-50/90"
                                        />
                                    )}
                                    <span className="relative z-10">{item.label}</span>
                                </a>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href={isAuthenticated ? route('dashboard') : route('login')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 sm:min-h-0 sm:h-10"
                        >
                            {isAuthenticated ? 'Buka Dashboard' : 'Masuk Sistem'}
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label="Buka menu navigasi"
                            aria-expanded={mobileMenuOpen}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 md:hidden"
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
                                    className={`flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                                        activeNav === item.id
                                            ? 'bg-blue-50 font-semibold text-[#2563EB]'
                                            : 'text-slate-700 hover:bg-slate-100'
                                    }`}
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
                    ref={heroRef}
                    onMouseMove={handleHeroMouseMove}
                    style={{ backgroundImage: HERO_THEME.bgGradient }}
                    className="relative scroll-mt-16 overflow-hidden text-white"
                >
                    {/* tsParticles Interactive Background */}
                    <Suspense fallback={null}>
                        <HeroParticles />
                    </Suspense>

                    {/* Interactive Cursor-Following Spotlight Gradient */}
                    <div
                        ref={spotlightRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[1]"
                        style={{
                            backgroundImage: `radial-gradient(600px circle at 50% 45%, ${HERO_THEME.spotlightPrimaryRgba}, ${HERO_THEME.spotlightSecondaryRgba} 40%, transparent 70%)`,
                        }}
                    />

                    <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-18 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:pb-28 lg:pt-20">
                        <div className="lg:col-span-7">
                            {/* Live Period & Institution Metadata */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, ease: EASE_OUT }}
                                className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-sm animate-float-badge"
                            >
                                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                                    <span
                                        style={{ backgroundColor: activeAccent.dotColor }}
                                        className="absolute inline-flex h-full w-full rounded-full opacity-75 transition-colors duration-1000 ease-in-out motion-safe:animate-ping"
                                    />
                                    <span
                                        style={{ backgroundColor: activeAccent.dotColor }}
                                        className="relative inline-flex h-2 w-2 rounded-full transition-colors duration-1000 ease-in-out"
                                    />
                                </span>
                                <span>Periode Bakti 2026–2027 &bull; FKIP Universitas Sulawesi Barat</span>
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.06, ease: EASE_OUT }}
                                className="max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl lg:text-[58px]"
                            >
                                Rumah Kolaborasi{' '}
                                <span
                                    style={{ color: activeAccent.text }}
                                    className="transition-colors duration-1000 ease-in-out"
                                >
                                    Pendidikan Teknologi
                                </span>{' '}
                                &amp; Vokasi
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT }}
                                className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg"
                            >
                                Himpunan Mahasiswa Jurusan Pendidikan Teknologi dan Vokasi, FKIP UNSULBAR — menggerakkan inovasi akademik, kaderisasi vokasional, dan tata kelola administrasi organisasi yang tertib.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.22, ease: EASE_OUT }}
                                className="mt-8 flex flex-wrap items-center gap-3.5"
                            >
                                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                    <Link
                                        href={isAuthenticated ? route('dashboard') : route('login')}
                                        style={{
                                            backgroundColor: HERO_THEME.ctaPrimaryBg,
                                            color: HERO_THEME.ctaPrimaryText,
                                            boxShadow: HERO_THEME.ctaPrimaryShadow,
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.backgroundColor = HERO_THEME.ctaPrimaryHoverBg;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = HERO_THEME.ctaPrimaryBg;
                                        }}
                                        className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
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
                                </motion.div>

                                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                    <a
                                        href={isAuthenticated ? route('struktur-organisasi.index') : '#struktur'}
                                        onClick={(e) => {
                                            if (!isAuthenticated) handleSmoothAnchor(e, '#struktur');
                                        }}
                                        style={{
                                            backgroundColor: HERO_THEME.ctaSecondaryBg,
                                            borderColor: HERO_THEME.ctaSecondaryBorder,
                                            color: HERO_THEME.ctaSecondaryText,
                                        }}
                                        className="inline-flex h-12 items-center justify-center rounded-xl border px-6 text-sm font-semibold transition-colors duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                    >
                                        Lihat Struktur Pengurus
                                    </a>
                                </motion.div>
                            </motion.div>

                            {/* Trust Metadata Row */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.28, ease: EASE_OUT }}
                                className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300"
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>46 Pengurus &amp; 11 MPK</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>7 Bidang Kerja Strategis</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>Arsip &amp; Persuratan Terintegrasi</span>
                                </span>
                            </motion.div>
                        </div>

                        {/* Right Layered Cabinet Showcase */}
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT }}
                            className="relative lg:col-span-5"
                        >
                            <div
                                style={{
                                    backgroundColor: HERO_THEME.cardBg,
                                    borderColor: HERO_THEME.cardBorder,
                                    borderTopColor: HERO_THEME.cardTopHighlight,
                                }}
                                className="animate-float-card rounded-2xl border p-6 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-7"
                            >
                                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                                    <div className="flex items-center gap-3">
                                        <HimatekvaLogo className="h-11 w-11 shrink-0" />
                                        <div>
                                            <div className="font-display text-sm font-bold text-white">
                                                Dewan Pengurus Inti
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-300">
                                                HIMATEKVA 2026–2027
                                            </div>
                                        </div>
                                    </div>
                                    <span
                                        style={{
                                            backgroundColor: activeAccent.badgeBg,
                                            color: activeAccent.text,
                                        }}
                                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-1000 ease-in-out"
                                    >
                                        Resmi SK 169
                                    </span>
                                </div>

                                {/* 2x2 BPH Inti Grid with Initials Badges */}
                                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {[
                                        { role: 'Ketua Umum', name: 'Aksanuddin', init: 'AK' },
                                        { role: 'Wakil Ketua', name: 'Muhammad Laihim Insan', init: 'ML' },
                                        { role: 'Sekretaris', name: 'Agussalim', init: 'AG' },
                                        { role: 'Bendahara', name: 'Farhiah Nailul Authar', init: 'FN' },
                                    ].map((person) => (
                                        <div
                                            key={person.role}
                                            className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5"
                                        >
                                            <span
                                                style={{
                                                    backgroundColor: HERO_THEME.cardInitialsBg,
                                                    color: HERO_THEME.cardInitialsText,
                                                }}
                                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold"
                                            >
                                                {person.init}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-xs text-slate-300">{person.role}</div>
                                                <div className="mt-0.5 font-display text-sm font-bold leading-snug text-white">
                                                    {person.name}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div
                                    style={{
                                        backgroundColor: HERO_THEME.cardMpkBg,
                                        borderColor: HERO_THEME.cardMpkBorder,
                                    }}
                                    className="mt-3 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs"
                                >
                                    <span className="text-slate-200">Ketua MPK</span>
                                    <span style={{ color: HERO_THEME.cardMpkText }} className="font-display font-bold">
                                        Sultan Al Faresi
                                    </span>
                                </div>

                                <div
                                    style={{ backgroundColor: HERO_THEME.cardSkBoxBg }}
                                    className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 px-4 py-3"
                                >
                                    <div className="min-w-0">
                                        <div className="text-xs text-slate-300">SK Dekan FKIP UNSULBAR</div>
                                        <div
                                            style={{ color: HERO_THEME.cardSkText }}
                                            className="mt-0.5 truncate font-mono text-xs font-semibold"
                                        >
                                            169/UN55.F8/HK.03.01/2026
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCopySk}
                                        className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                    >
                                        {copiedSk ? 'Tersalin' : 'Salin SK'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* 3. Overlapping Identity & Real Stats Bar */}
                <section id="tentang" className="relative z-10 scroll-mt-24 px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={SECTION_VIEWPORT}
                        variants={staggerContainerVariants}
                        className="mx-auto -mt-10 max-w-7xl rounded-2xl border border-slate-200/90 bg-white px-6 py-7 shadow-[0_20px_50px_-24px_rgba(10,22,51,0.18)] sm:px-8 lg:py-8"
                    >
                        <div className="grid grid-cols-2 divide-slate-200 sm:grid-cols-4 lg:grid-cols-6 lg:divide-x">
                            <motion.div variants={fadeUpItemVariants} className="py-2 pr-4">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Periode Bakti
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums">
                                    2026–2027
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    09 Okt 2026 – Des 2027
                                </div>
                            </motion.div>

                            <motion.div variants={fadeUpItemVariants} className="py-2 pl-4 sm:px-6">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Bidang Kerja
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-[#2563EB] tabular-nums">
                                    7 Bidang
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    Unit strategis himpunan
                                </div>
                            </motion.div>

                            <motion.div variants={fadeUpItemVariants} className="py-2 pr-4 sm:px-6">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Pengurus Harian
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums">
                                    46 Pengurus
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    BPH Inti &amp; anggota bidang
                                </div>
                            </motion.div>

                            <motion.div variants={fadeUpItemVariants} className="py-2 pl-4 sm:px-6">
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Pengawas &amp; Konsultasi
                                </div>
                                <div className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums">
                                    11 MPK
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    Ketua &amp; anggota MPK
                                </div>
                            </motion.div>

                            <motion.div
                                variants={fadeUpItemVariants}
                                className="col-span-2 border-t border-slate-200 pt-4 sm:col-span-4 lg:col-span-2 lg:border-t-0 lg:pl-6 lg:pt-2"
                            >
                                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    SK Dekan FKIP UNSULBAR
                                </div>
                                <div className="mt-1.5 font-mono text-base font-bold text-[#2563EB]">
                                    169/UN55.F8/HK.03.01/2026
                                </div>
                                <div className="mt-1 text-xs text-slate-600">
                                    Ditetapkan resmi di Majene, 09 Oktober 2026
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </section>

                {/* Marquee Strip Berjalan */}
                <div className="marquee-group relative mt-8 overflow-hidden border-y border-slate-200/80 bg-white/80 py-3.5 backdrop-blur-sm">
                    <div className="flex w-max animate-marquee items-center">
                        {[0, 1].map((dupIndex) => (
                            <div
                                key={dupIndex}
                                aria-hidden={dupIndex === 1}
                                className="flex shrink-0 items-center gap-8 pr-8"
                            >
                                {MARQUEE_ITEMS.map((item) => (
                                    <span
                                        key={`${dupIndex}-${item}`}
                                        className="inline-flex items-center gap-3 whitespace-nowrap text-xs font-semibold tracking-wide text-slate-600"
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                                        <span className={item.startsWith('SK No.') ? 'font-mono text-slate-800' : ''}>
                                            {item}
                                        </span>
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                {/* 4. 7 Bidang Kerja */}
                <section
                    id="struktur"
                    className="mx-auto max-w-7xl scroll-mt-16 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={SECTION_VIEWPORT}
                        transition={{ duration: 0.5, ease: EASE_OUT }}
                        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
                    >
                        <div className="max-w-2xl">
                            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-3xl">
                                Tujuh Bidang Kerja HIMATEKVA
                            </h2>
                            <p className="mt-2.5 text-base text-slate-600">
                                Setiap bidang mengemban mandat program kerja terukur untuk pengembangan akademik, vokasi, kewirausahaan, serta pengabdian mahasiswa.
                            </p>
                        </div>

                        {isAuthenticated && (
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Link
                                    href={route('struktur-organisasi.index')}
                                    className="group inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                                >
                                    <span>Buka Bagan Lengkap</span>
                                    <span
                                        aria-hidden="true"
                                        className="motion-safe:transition-transform motion-safe:duration-150 group-hover:translate-x-0.5"
                                    >
                                        &rarr;
                                    </span>
                                </Link>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* Featured Top Pair (Uniform Tinted Card + Blue-Gold Spotlight) */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={SECTION_VIEWPORT}
                        variants={staggerContainerVariants}
                        className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2"
                    >
                        {featuredBidang.map((bidang) => (
                            <motion.div key={bidang.name} variants={fadeUpItemVariants} className="group">
                                <BidangSpotlightCard
                                    bidang={bidang}
                                    featured
                                    shouldReduceMotion={Boolean(shouldReduceMotion)}
                                />
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Remaining 5 Bidang: 3 + 2 grid (Uniform Tinted Card + Blue-Gold Spotlight) */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={SECTION_VIEWPORT}
                        variants={staggerContainerVariants}
                        className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6"
                    >
                        {otherBidang.map((bidang, idx) => (
                            <motion.div
                                key={bidang.name}
                                variants={fadeUpItemVariants}
                                className={`group ${
                                    idx < 3
                                        ? 'lg:col-span-2'
                                        : 'lg:col-span-3'
                                } ${idx === 4 ? 'md:col-span-2 lg:col-span-3' : ''}`}
                            >
                                <BidangSpotlightCard
                                    bidang={bidang}
                                    shouldReduceMotion={Boolean(shouldReduceMotion)}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                </section>

                {/* 5. Sorotan Layanan Sistem Digital (Auto-Cycling Showcase) */}
                <section
                    id="layanan"
                    className="scroll-mt-16 overflow-x-clip border-t border-slate-200/80 bg-[#F1F5F9]"
                >
                    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={SECTION_VIEWPORT}
                            transition={{ duration: 0.5, ease: EASE_OUT }}
                            className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
                        >
                            <div className="max-w-2xl">
                                <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-3xl">
                                    Tata Kelola Administrasi Digital Terpadu
                                </h2>
                                <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                                    HIMATEKVA mengelola persuratan, pengarsipan, dan dokumentasi kelembagaan dalam satu sistem internal yang tertib, aman, dan diaudit lintas periode kepengurusan.
                                </p>
                            </div>
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Link
                                    href={isAuthenticated ? route('dashboard') : route('login')}
                                    className="group inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                                >
                                    <span>{isAuthenticated ? 'Buka Portal' : 'Masuk ke Portal'}</span>
                                    <span
                                        aria-hidden="true"
                                        className="motion-safe:transition-transform motion-safe:duration-150 group-hover:translate-x-0.5"
                                    >
                                        &rarr;
                                    </span>
                                </Link>
                            </motion.div>
                        </motion.div>

                        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
                            {/* Left: Auto-Cycling Service Cards (non-clickable) */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={SECTION_VIEWPORT}
                                transition={{ duration: 0.55, ease: EASE_OUT }}
                                className="space-y-3 lg:col-span-5"
                            >
                                {DIGITAL_SERVICES.map((service, index) => {
                                    const isActive = index === activeIndex;
                                    return (
                                        <div
                                            key={service.id}
                                            className={`pointer-events-none select-none cursor-default overflow-hidden rounded-2xl border transition-all duration-300 ${
                                                isActive
                                                    ? 'border-blue-300 bg-white shadow-[0_14px_30px_-18px_rgba(37,99,235,0.35)]'
                                                    : 'border-slate-200/80 bg-white/70 opacity-75'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3.5 p-4">
                                                <div
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
                                                        isActive
                                                            ? 'bg-[#2563EB] text-white shadow-sm'
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {service.icon}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-display text-sm font-bold text-slate-900">
                                                            {service.title}
                                                        </span>
                                                        {isActive && (
                                                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                                                                Aktif
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                        {service.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </motion.div>

                            {/* Right: Live Product Window Preview */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={SECTION_VIEWPORT}
                                transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                                className="lg:col-span-7 lg:sticky lg:top-24"
                            >
                                <div className="relative overflow-hidden rounded-2xl border border-slate-300/60 bg-[#07122E] text-white shadow-[0_28px_70px_-28px_rgba(10,22,51,0.55)]">
                                    {/* Ambient glow inside preview window */}
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl"
                                    />

                                    {/* Window Chrome Bar */}
                                    <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#050C20] px-5 py-3.5">
                                        <div className="flex items-center gap-2">
                                            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                                            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                                            <span className="ml-3 rounded-md bg-white/5 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                                                {activeService.routeLabel}
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-semibold text-blue-300">
                                            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                            {activeService.statusLabel}
                                        </span>
                                    </div>

                                    {/* Animated Content Swap per Service */}
                                    <div className="relative z-10 min-h-[395px] p-6 sm:min-h-[410px] sm:p-8">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={activeService.id}
                                                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                                                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                                            >
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm">
                                                    {activeService.icon}
                                                </span>
                                                <div>
                                                    <div className="font-display text-base font-bold text-white">
                                                        {activeService.title}
                                                    </div>
                                                    <div className="text-xs text-slate-300">
                                                        Portal Administrasi HIMATEKVA
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-300">
                                                Periode 2026–2027
                                            </span>
                                        </div>

                                        {/* Service-specific miniature visual mockup */}
                                        {activeService.id === 'persuratan' && (
                                            <div className="mt-5 grid grid-cols-3 gap-2">
                                                {['1. Pilih Template', '2. Isi Metadata', '3. Terbit .DOCX'].map((step, idx) => (
                                                    <div
                                                        key={step}
                                                        className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${
                                                            idx === 2
                                                                ? 'border-blue-400/40 bg-blue-500/20 text-blue-200'
                                                                : 'border-white/10 bg-white/[0.03] text-slate-300'
                                                        }`}
                                                    >
                                                        {step}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {activeService.id === 'arsip' && (
                                            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                                {['Umum', 'Unit', 'Keuangan', 'Terbatas'].map((cls) => (
                                                    <div
                                                        key={cls}
                                                        className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-center text-xs font-semibold text-slate-200"
                                                    >
                                                        {cls}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {activeService.id === 'sertifikat' && (
                                            <div className="mt-5 rounded-xl border border-amber-300/30 bg-gradient-to-br from-[#0F2357] to-[#0A1633] p-4 text-center">
                                                <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                                                    Sertifikat Penghargaan Resmi
                                                </div>
                                                <div className="mt-1 font-display text-sm font-bold text-white">
                                                    Workshop Teknologi &amp; Vokasi 2026
                                                </div>
                                                <div className="mt-1 font-mono text-xs text-blue-300">
                                                    D.012/WORKSHOP/HIMATEKVA/FKIP-UNSULBAR/X/2026
                                                </div>
                                            </div>
                                        )}

                                        {activeService.id === 'struktur' && (
                                            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                                                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
                                                    <div className="font-display text-sm font-bold text-white">4</div>
                                                    <div className="text-[11px] text-slate-300">BPH Inti</div>
                                                </div>
                                                <div className="rounded-lg border border-blue-400/30 bg-blue-500/15 p-2.5">
                                                    <div className="font-display text-sm font-bold text-blue-200">7</div>
                                                    <div className="text-[11px] text-blue-200">Bidang Kerja</div>
                                                </div>
                                                <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2.5">
                                                    <div className="font-display text-sm font-bold text-amber-300">11</div>
                                                    <div className="text-[11px] text-amber-200">MPK</div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Main Code / Highlight Box */}
                                        <div className="mt-4 rounded-xl border border-white/10 bg-[#0C1D46] p-4">
                                            <div className="text-xs font-medium text-slate-300">
                                                {activeService.previewTitle}
                                            </div>
                                            <div className="mt-1.5 break-words font-mono text-sm font-semibold text-blue-300">
                                                {activeService.previewCode}
                                            </div>
                                            <p className="mt-2 text-xs leading-relaxed text-slate-300">
                                                {activeService.previewMeta}
                                            </p>
                                        </div>

                                        {/* Realistic Sample Rows */}
                                        <div className="mt-3 space-y-2">
                                            {activeService.sampleRows.map((row) => (
                                                <div
                                                    key={row.label}
                                                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs"
                                                >
                                                    <span className="truncate font-medium text-slate-200">
                                                        {row.label}
                                                    </span>
                                                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-semibold ${row.tagStyle}`}>
                                                        {row.tag}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Bottom Feature Highlights + Action */}
                                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                                            <div className="flex flex-wrap gap-2">
                                                {activeService.highlights.map((item) => (
                                                    <span
                                                        key={item}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-200"
                                                    >
                                                        <span className="relative flex h-2 w-2 items-center justify-center">
                                                            {item === 'Siap Unduh' && (
                                                                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                                                            )}
                                                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                                        </span>
                                                        {item}
                                                    </span>
                                                ))}
                                            </div>

                                            <Link
                                                href={isAuthenticated ? route('dashboard') : route('login')}
                                                className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                            >
                                                {isAuthenticated ? 'Buka Modul →' : 'Akses Sistem →'}
                                            </Link>
                                        </div>
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Pre-Footer Closing CTA Band */}
                <section className="bg-white py-14 sm:py-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={SECTION_VIEWPORT}
                        transition={{ duration: 0.5, ease: EASE_OUT }}
                        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
                    >
                        <div className="relative overflow-hidden rounded-3xl border border-white/15 border-t-white/25 bg-gradient-to-br from-[#07122E] via-[#0C1F4D] to-[#132E73] px-6 py-10 text-white shadow-[0_28px_70px_-24px_rgba(10,22,51,0.5)] sm:px-10 sm:py-12 lg:px-12">
                            {/* Animated Ambient Glow Blobs */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-blue-500/25 blur-3xl animate-ambient-blob"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl animate-ambient-blob-reverse"
                            />

                            {/* Subtle PCB Circuit Bookend */}
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 520 220"
                                fill="none"
                                className="pointer-events-none absolute right-0 top-0 h-full w-auto text-blue-300/10"
                            >
                                <path d="M120 36H290L335 80H500" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M190 150H340L385 105H510" stroke="currentColor" strokeWidth="1.5" />
                                <circle cx="290" cy="36" r="4" fill="currentColor" />
                                <circle cx="340" cy="150" r="4" fill="#FBBF24" fillOpacity="0.45" />
                            </svg>

                            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                                <div className="lg:col-span-7">
                                    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-xs font-medium text-slate-200 backdrop-blur-sm">
                                        <span className="relative flex h-2 w-2 items-center justify-center">
                                            <span
                                                style={{ backgroundColor: activeAccent.dotColor }}
                                                className="absolute inline-flex h-full w-full rounded-full opacity-75 transition-colors duration-1000 ease-in-out motion-safe:animate-ping"
                                            />
                                            <span
                                                style={{ backgroundColor: activeAccent.dotColor }}
                                                className="relative inline-flex h-1.5 w-1.5 rounded-full transition-colors duration-1000 ease-in-out"
                                            />
                                        </span>
                                        <span>Portal Resmi Pengurus &bull; Periode 2026–2027</span>
                                    </div>

                                    <h2 className="mt-4 font-display text-3xl font-bold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl">
                                        Kelola Administrasi &amp; Agenda{' '}
                                        <span
                                            style={{ color: activeAccent.text }}
                                            className="font-serif-accent text-[1.12em] font-normal italic tracking-normal transition-colors duration-1000 ease-in-out"
                                        >
                                            Lebih Tertib &amp; Terpadu
                                        </span>
                                    </h2>

                                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                                        Masuk ke portal pengurus untuk menerbitkan surat resmi, mengakses arsip digital privat, dan memantau struktur kepengurusan periode 2026–2027.
                                    </p>

                                    <div className="mt-5 flex flex-wrap gap-2">
                                        {['Penomoran A–E Otomatis', 'Arsip Google Drive Privat', 'Log Audit Aktif'].map((tag) => (
                                            <span
                                                key={tag}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-200"
                                            >
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="lg:col-span-5">
                                    <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md sm:p-6">
                                        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                                            <div className="flex items-center gap-3">
                                                <HimatekvaLogo className="h-10 w-10 shrink-0" />
                                                <div>
                                                    <div className="font-display text-sm font-bold text-white">
                                                        Portal Administrasi
                                                    </div>
                                                    <div className="font-mono text-xs text-blue-300">
                                                        SK 169/UN55.F8/HK.03.01/2026
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                                                <Link
                                                    href={isAuthenticated ? route('dashboard') : route('login')}
                                                    className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(37,99,235,0.75)] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                                                >
                                                    <span>{isAuthenticated ? 'Buka Dashboard' : 'Masuk ke Sistem'}</span>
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
                                            </motion.div>
                                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                                <a
                                                    href={isAuthenticated ? route('struktur-organisasi.index') : '#struktur'}
                                                    onClick={(e) => {
                                                        if (!isAuthenticated) handleSmoothAnchor(e, '#struktur');
                                                    }}
                                                    className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                                >
                                                    Lihat 7 Bidang
                                                </a>
                                            </motion.div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>
            </main>

            {/* 6. Footer */}
            <footer className="bg-[#060D1F] text-slate-300">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SECTION_VIEWPORT}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                    className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
                >
                    <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-start">
                        <div className="max-w-sm">
                            <div className="flex items-center gap-3">
                                <HimatekvaLogo className="h-10 w-10 shrink-0" />
                                <div>
                                    <div className="font-display text-base font-bold tracking-[-0.015em] text-white">
                                        HIMATEKVA
                                    </div>
                                    <div className="text-xs text-slate-300">
                                        Pendidikan Teknologi dan Vokasi
                                    </div>
                                </div>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-slate-300">
                                Fakultas Keguruan dan Ilmu Pendidikan, Universitas Sulawesi Barat.
                                <br />
                                Jl. Prof. Dr. Baharuddin Lopa, S.H., Talumung, Majene, Sulawesi Barat.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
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
                            <a
                                href="#beranda"
                                onClick={(e) => handleSmoothAnchor(e, '#beranda')}
                                className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                            >
                                <span>Ke atas</span>
                                <span aria-hidden="true">&uarr;</span>
                            </a>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col items-start justify-between gap-2 text-xs text-slate-300 sm:flex-row sm:items-center">
                        <p>&copy; 2026–2027 HIMATEKVA FKIP-UNSULBAR. Seluruh hak cipta dilindungi.</p>
                        <p className="font-mono text-slate-300">
                            SK: 169/UN55.F8/HK.03.01/2026
                        </p>
                    </div>
                </motion.div>
            </footer>
        </div>
        </MotionConfig>
    );
}
