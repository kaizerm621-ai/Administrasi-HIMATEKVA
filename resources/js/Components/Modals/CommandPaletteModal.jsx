import { router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function CommandPaletteModal({
    open,
    onClose,
    isAdmin = false,
    canViewReports = false,
}) {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);

    const commands = useMemo(() => {
        const items = [
            {
                id: 'nav-dashboard',
                group: 'Navigasi',
                label: 'Dashboard',
                description: 'Ringkasan persuratan, metrik, dan aktivitas terbaru',
                href: route('dashboard'),
            },
            {
                id: 'nav-persuratan',
                group: 'Navigasi',
                label: 'Persuratan',
                description: 'Folder surat keluar A–E, permintaan, surat masuk, templat',
                href: route('persuratan.index'),
            },
            {
                id: 'nav-arsip',
                group: 'Navigasi',
                label: 'Arsip Digital',
                description: 'Repositori berkas lintas periode & pencarian arsip',
                href: route('arsip.index'),
            },
            {
                id: 'nav-struktur',
                group: 'Navigasi',
                label: 'Struktur Organisasi',
                description: 'Bagan BPH Inti, 7 Bidang Kerja, dan MPK SK 169',
                href: route('struktur-organisasi.index'),
            },
            ...(canViewReports
                ? [
                      {
                          id: 'nav-laporan',
                          group: 'Navigasi',
                          label: 'Laporan Agenda',
                          description: 'Rekapitulasi buku agenda & ekspor CSV / XLSX',
                          href: route('laporan.index'),
                      },
                  ]
                : []),
            ...(isAdmin
                ? [
                      {
                          id: 'nav-organisasi',
                          group: 'Pengaturan',
                          label: 'Organisasi & Periode',
                          description: 'Kelola penugasan pengurus, hak admin, dan tutup periode',
                          href: route('organisasi.index'),
                      },
                      {
                          id: 'nav-template',
                          group: 'Pengaturan',
                          label: 'Template Surat & Sertifikat',
                          description: 'Unduh & perbarui template .docx serta background sertifikat',
                          href: route('template-surat.index'),
                      },
                      {
                          id: 'nav-log',
                          group: 'Pengaturan',
                          label: 'Log Aktivitas',
                          description: 'Audit trail perubahan data, persuratan, dan template',
                          href: route('log-aktivitas.index'),
                      },
                      {
                          id: 'act-buat-surat',
                          group: 'Aksi Cepat',
                          label: 'Buat Surat Otomatis (.docx)',
                          description: 'Generate surat resmi HIMATEKVA ke Google Drive',
                          href: route('persuratan.letters.create-invitation'),
                      },
                      {
                          id: 'act-surat-masuk',
                          group: 'Aksi Cepat',
                          label: 'Catat Surat Masuk Baru',
                          description: 'Input surat masuk eksternal ke arsip digital',
                          href: route('persuratan.index', { tab: 'surat_masuk' }),
                      },
                  ]
                : []),
            {
                id: 'act-permintaan',
                group: 'Aksi Cepat',
                label: 'Ajukan Permintaan Surat',
                description: 'Kirim draf permohonan penomoran surat ke Sekretaris Umum',
                href: route('persuratan.index', { tab: 'permintaan' }),
            },
        ];

        const q = query.trim().toLowerCase();
        if (!q) return items;
        return items.filter(
            (item) =>
                item.label.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                item.group.toLowerCase().includes(q),
        );
    }, [query, isAdmin, canViewReports]);

    useEffect(() => {
        if (!open) {
            setQuery('');
            setSelectedIndex(0);
            return undefined;
        }
        const timer = setTimeout(() => {
            inputRef.current?.focus();
        }, 40);
        return () => clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    const handleSelect = (item) => {
        if (!item) return;
        onClose();
        router.visit(item.href);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex((prev) => (commands.length ? (prev + 1) % commands.length : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex((prev) =>
                commands.length ? (prev - 1 + commands.length) % commands.length : 0,
            );
        } else if (e.key === 'Enter' && commands[selectedIndex]) {
            e.preventDefault();
            handleSelect(commands[selectedIndex]);
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <div
                    className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-16 sm:pt-24"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Command Palette"
                    onKeyDown={handleKeyDown}
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: 'easeOut' }}
                        className="fixed inset-0 bg-[#0F2357]/45 backdrop-blur-[2px]"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.97, y: -6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97, y: -6 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-20px_rgba(15,35,87,0.4)]"
                    >
                        {/* Search Input */}
                        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5">
                            <svg
                                className="h-4 w-4 shrink-0 text-slate-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z" />
                            </svg>
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Ketik halaman atau aksi cepat (mis. Buat Surat, Arsip, Struktur)..."
                                className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                            />
                            <kbd className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">
                                ESC
                            </kbd>
                        </div>

                        {/* Command List */}
                        <div className="max-h-80 overflow-y-auto p-2">
                            {commands.length === 0 ? (
                                <div className="px-4 py-10 text-center text-xs text-slate-500">
                                    Tidak ada menu atau aksi yang cocok dengan &ldquo;{query}&rdquo;.
                                </div>
                            ) : (
                                <ul className="space-y-0.5">
                                    {commands.map((item, idx) => {
                                        const isSelected = idx === selectedIndex;
                                        return (
                                            <li key={item.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelect(item)}
                                                    onMouseEnter={() => setSelectedIndex(idx)}
                                                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors duration-100 ${
                                                        isSelected
                                                            ? 'bg-blue-50 text-[#1D4ED8]'
                                                            : 'text-slate-700 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold">
                                                            {item.label}
                                                        </div>
                                                        <div className="truncate text-xs text-slate-500">
                                                            {item.description}
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                                            isSelected
                                                                ? 'bg-blue-100 text-[#1D4ED8]'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        {item.group}
                                                    </span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500">
                            <span>Gunakan &uarr; &darr; untuk memilih, Enter untuk membuka</span>
                            <span className="font-semibold text-slate-600">Ctrl + K</span>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
