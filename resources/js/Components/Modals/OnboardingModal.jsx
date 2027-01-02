import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

const ONBOARDING_SLIDES = [
    {
        step: '01 / 03',
        badge: 'Periode 2026/2027',
        title: 'Selamat Datang di Administrasi-HIMATEKVA',
        description:
            'Pusat kendali administrasi digital untuk pengurus HIMATEKVA FKIP Universitas Sulawesi Barat — dirancang agar pengelolaan surat, arsip, dan dokumen resmi lebih cepat dan tertib.',
        highlights: [
            'Terhubung langsung dengan penyimpanan privat Google Drive',
            'Rekap otomatis ke Buku Agenda & Log Aktivitas pengurus',
            'Akses cepat lintas modul dengan pintasan Ctrl + K',
        ],
        accentBg: 'bg-blue-50 text-[#3B82F6] border-blue-100',
        icon: (
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
        ),
    },
    {
        step: '02 / 03',
        badge: 'Persuratan Otomatis',
        title: 'Buat Surat .docx & Penomoran Kode A–E',
        description:
            'Ajukan permintaan surat atau buat dokumen Word (.docx) otomatis dari template resmi HIMATEKVA. Sistem akan melanjutkan nomor urut kode A–E secara berurutan tanpa bentrok.',
        highlights: [
            'A (Internal) · B (Eksternal) · C (Tugas) · D (Sertifikat) · E (SK)',
            'Template resmi siap unduh & revisi sebelum pengesahan final',
            'Persetujuan dan penomoran terpusat melalui Sekretaris Umum',
        ],
        accentBg: 'bg-blue-50 text-[#3B82F6] border-blue-100',
        icon: (
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        ),
    },
    {
        step: '03 / 03',
        badge: 'Arsip Digital',
        title: 'Simpan & Cari Dokumen per Kode Folder',
        description:
            'Seluruh surat masuk, Surat Keputusan (SK), notulensi rapat, dan LPJ kegiatan tersusun rapi per folder kategori sehingga mudah dipratinjau maupun diunduh kapan saja.',
        highlights: [
            'Pratinjau langsung PDF, gambar, DOCX, dan XLSX tanpa keluar halaman',
            'Unggah dokumen cepat dengan fitur seret & lepas (drag-and-drop)',
            'Riwayat perubahan dan akses berkas tercatat aman di Log Audit',
        ],
        accentBg: 'bg-amber-50 text-amber-600 border-amber-200/80',
        icon: (
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
        ),
    },
];

export default function OnboardingModal({ open, onClose }) {
    const [slideIndex, setSlideIndex] = useState(0);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        if (open) {
            setSlideIndex(0);
        }
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose?.();
            } else if (e.key === 'ArrowRight') {
                setSlideIndex((prev) => Math.min(ONBOARDING_SLIDES.length - 1, prev + 1));
            } else if (e.key === 'ArrowLeft') {
                setSlideIndex((prev) => Math.max(0, prev - 1));
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    const currentSlide = ONBOARDING_SLIDES[slideIndex] ?? ONBOARDING_SLIDES[0];
    const isFirst = slideIndex === 0;
    const isLast = slideIndex === ONBOARDING_SLIDES.length - 1;

    return (
        <AnimatePresence>
            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="onboarding-modal-title"
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
                    />

                    {/* Modal Card */}
                    <motion.div
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
                    >
                        {/* Top Accent Strip */}
                        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                                    {currentSlide.badge}
                                </span>
                                <span className="font-mono text-xs font-semibold tabular-nums text-slate-400">
                                    {currentSlide.step}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                                aria-label="Tutup panduan"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Slide Content */}
                        <div className="px-6 py-6">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={slideIndex}
                                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
                                    animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                                >
                                    <div
                                        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${currentSlide.accentBg}`}
                                    >
                                        {currentSlide.icon}
                                    </div>

                                    <h2
                                        id="onboarding-modal-title"
                                        className="mt-4 text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
                                    >
                                        {currentSlide.title}
                                    </h2>

                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                        {currentSlide.description}
                                    </p>

                                    <ul className="mt-4 space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                                        {currentSlide.highlights.map((item) => (
                                            <li key={item} className="flex items-start gap-2.5 text-xs leading-5 text-slate-700">
                                                <span className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#3B82F6]">
                                                    <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </span>
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Footer Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                            {/* Step Dots */}
                            <div className="flex items-center gap-1.5" aria-label="Navigasi slide">
                                {ONBOARDING_SLIDES.map((slide, idx) => (
                                    <button
                                        key={slide.step}
                                        type="button"
                                        onClick={() => setSlideIndex(idx)}
                                        aria-label={`Slide ${idx + 1}`}
                                        className={`h-2 rounded-full transition-all duration-200 ${
                                            idx === slideIndex
                                                ? 'w-6 bg-[#3B82F6]'
                                                : 'w-2 bg-slate-300 hover:bg-slate-400'
                                        }`}
                                    />
                                ))}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2">
                                {!isLast && (
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-800"
                                    >
                                        Lewati
                                    </button>
                                )}

                                {!isFirst && (
                                    <button
                                        type="button"
                                        onClick={() => setSlideIndex((prev) => Math.max(0, prev - 1))}
                                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                                    >
                                        Kembali
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (isLast) {
                                            onClose?.();
                                        } else {
                                            setSlideIndex((prev) => Math.min(ONBOARDING_SLIDES.length - 1, prev + 1));
                                        }
                                    }}
                                    className="inline-flex items-center justify-center rounded-xl bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2563EB] active:scale-[0.98]"
                                >
                                    {isLast ? 'Mulai Sekarang' : 'Lanjut'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
