import { usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Global Toast Notification
 *
 * Sumber pesan:
 * 1. Server flash melalui props.flash.success / flash.error (boleh string
 *    atau array { variant, title, message }).
 * 2. Event klien `himatekva:toast` — gunakan helper `toast.*` untuk aksi
 *    yang tidak melalui redirect Inertia (unduh berkas, ekspor laporan).
 */

export const TOAST_EVENT = 'himatekva:toast';

const AUTO_DISMISS_MS = 5000;
const EXIT_MS = 220;
const MAX_TOASTS = 4;

/**
 * Preset lima varian sesuai gambar referensi T01–T05.
 * message boleh berupa fungsi (context) => string untuk pesan dinamis.
 */
const VARIANT_PRESETS = {
    // T01 — Unduh Berkas
    download: {
        tone: 'check',
        title: 'Aksi Berhasil Diproses',
        message:
            'Berkas berhasil diunduh & tercatat di Log Audit (hanya baca)',
        closeStyle: 'square',
    },
    // T02 — Ekspor Laporan Agenda
    export: {
        tone: 'check',
        title: 'Ekspor Buku Agenda Berhasil',
        message: (context = {}) =>
            `Buku Agenda Surat ${context.tahun ?? new Date().getFullYear()} berhasil diekspor (CSV/XLSX)`,
        closeStyle: 'square',
    },
    // T03 — Organisasi & Pengaturan
    settings: {
        tone: 'check',
        title: 'Pengaturan Berhasil Disimpan',
        message:
            'Penugasan pengurus berhasil disimpan & tercatat di Log Audit.',
        closeStyle: 'square',
    },
    // T04 — Persuratan
    letter: {
        tone: 'check',
        title: 'Aksi Persuratan Berhasil',
        message: 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        closeStyle: 'square',
    },
    // T05 — Arsip Digital (ikon centang hijau bulat, tombol tutup polos)
    archive: {
        tone: 'green-check',
        title: 'Dokumen berhasil diarsipkan',
        message: 'Tersimpan di Arsip Digital & tercatat di Log Audit',
        closeStyle: 'plain',
    },
    success: {
        tone: 'check',
        title: 'Berhasil',
        message: '',
        closeStyle: 'square',
    },
    error: {
        tone: 'error',
        title: 'Terjadi Kesalahan',
        message: '',
        closeStyle: 'square',
    },
};

let toastSequence = 0;

/**
 * Helper pemanggilan toast dari mana saja (tanpa React context).
 *
 * toast({ variant: 'letter' })
 * toast.download()
 * toast.export(2026)
 * toast.letter({ message: 'Pesan khusus' })
 */
export function toast(detail) {
    if (typeof window === 'undefined') return;
    const payload =
        typeof detail === 'string' ? { message: detail } : (detail ?? {});
    window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: payload }));
}

toast.download = (overrides = {}) =>
    toast({ variant: 'download', ...overrides });
toast.export = (tahun, overrides = {}) =>
    toast({ variant: 'export', context: { tahun }, ...overrides });
toast.settings = (overrides = {}) =>
    toast({ variant: 'settings', ...overrides });
toast.letter = (overrides = {}) => toast({ variant: 'letter', ...overrides });
toast.archive = (overrides = {}) =>
    toast({ variant: 'archive', ...overrides });
toast.success = (message, title) =>
    toast({ variant: 'success', message, title });
toast.error = (message, title) =>
    toast({ variant: 'error', message, title });

function resolveToast(input = {}) {
    const variant =
        input.variant && VARIANT_PRESETS[input.variant]
            ? input.variant
            : input.type === 'error'
              ? 'error'
              : 'success';
    const preset = VARIANT_PRESETS[variant];
    const context = input.context ?? {};
    const fallbackMessage =
        typeof preset.message === 'function'
            ? preset.message(context)
            : preset.message;

    return {
        variant,
        tone: preset.tone,
        closeStyle: preset.closeStyle,
        title: input.title ?? preset.title,
        message: input.message ?? fallbackMessage,
    };
}

/**
 * Normalisasi flash server yang bisa berupa string atau array.
 * Bentuk array yang diharapkan middleware:
 * { type, variant, title, message }
 */
function normalizeFlash(flash, type) {
    if (flash === null || flash === undefined || flash === '') return null;

    if (typeof flash === 'string') {
        return resolveToast({ type, message: flash });
    }

    if (typeof flash === 'object') {
        return resolveToast({ ...flash, type: flash.type ?? type });
    }

    return null;
}

function CheckIcon({ className = 'h-5 w-5' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
            />
        </svg>
    );
}

function CloseIcon({ className = 'h-4 w-4' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
            />
        </svg>
    );
}

function ToastItem({ item, onClose, onExited }) {
    const [entered, setEntered] = useState(false);
    const [leaving, setLeaving] = useState(false);
    const [paused, setPaused] = useState(false);
    const remainingRef = useRef(AUTO_DISMISS_MS);
    const startedAtRef = useRef(0);
    const timerRef = useRef(null);

    const clearTimer = useCallback(() => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const startTimer = useCallback(
        (duration) => {
            clearTimer();
            startedAtRef.current = Date.now();
            timerRef.current = window.setTimeout(() => {
                onClose(item.id);
            }, duration);
        },
        [clearTimer, item.id, onClose],
    );

    useEffect(() => {
        const frame = window.requestAnimationFrame(() => setEntered(true));
        startTimer(remainingRef.current);
        return () => {
            window.cancelAnimationFrame(frame);
            clearTimer();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Saat parent menandai item keluar, jalankan animasi lalu unmount.
    useEffect(() => {
        if (!item.leaving) return undefined;
        setLeaving(true);
        clearTimer();
        const exitTimer = window.setTimeout(() => onExited(item.id), EXIT_MS);
        return () => window.clearTimeout(exitTimer);
    }, [item.leaving, item.id, onExited, clearTimer]);

    const pause = () => {
        setPaused(true);
        if (timerRef.current === null) return;
        remainingRef.current = Math.max(
            400,
            remainingRef.current - (Date.now() - startedAtRef.current),
        );
        clearTimer();
    };

    const resume = () => {
        setPaused(false);
        if (!item.leaving) startTimer(remainingRef.current);
    };

    const visible = entered && !leaving;
    const isError = item.tone === 'error';
    const isArchiveOrSuccess = item.tone === 'green-check' || item.variant === 'archive';

    const iconWrapClass = isError
        ? 'bg-rose-50 text-rose-600 ring-rose-200/80'
        : isArchiveOrSuccess
          ? 'bg-emerald-50 text-emerald-600 ring-emerald-200/80'
          : 'bg-blue-50 text-[#2563EB] ring-blue-200/80';

    const accentBarClass = isError
        ? 'bg-rose-500'
        : isArchiveOrSuccess
          ? 'bg-emerald-500'
          : 'bg-[#2563EB]';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: 24, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role={isError ? 'alert' : 'status'}
            onMouseEnter={pause}
            onMouseLeave={resume}
            onFocusCapture={pause}
            onBlurCapture={resume}
            className="pointer-events-auto relative flex w-full items-center gap-2.5 overflow-hidden rounded-xl border border-slate-200/90 bg-white/95 py-2.5 pl-3 pr-2 backdrop-blur-md shadow-[0_10px_28px_-8px_rgba(15,23,42,0.16),0_2px_6px_-1px_rgba(15,23,42,0.06)]"
        >
            {/* Status Icon */}
            <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${iconWrapClass}`}
            >
                {isError ? (
                    <span className="text-[11px] font-extrabold" aria-hidden="true">
                        !
                    </span>
                ) : (
                    <CheckIcon className="h-3.5 w-3.5" />
                )}
            </span>

            {/* Copy */}
            <div className="min-w-0 flex-1 pr-0.5">
                <p className="font-sans text-xs font-bold leading-4 text-slate-900">
                    {item.title}
                </p>
                {item.message ? (
                    <p className="mt-0.5 line-clamp-2 font-sans text-[11px] leading-snug text-slate-600">
                        {item.message}
                    </p>
                ) : null}
            </div>

            {/* Close Button */}
            <button
                type="button"
                onClick={() => onClose(item.id)}
                aria-label="Tutup notifikasi"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 active:scale-95"
            >
                <CloseIcon className="h-3.5 w-3.5" />
            </button>

            {/* Auto-dismiss progress bar */}
            <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-0.5 origin-left ${accentBarClass} opacity-75`}
                style={{
                    animation: `toast-shrink ${AUTO_DISMISS_MS}ms linear forwards`,
                    animationPlayState: paused ? 'paused' : 'running',
                }}
            />
        </motion.div>
    );
}

export default function ToastHost() {
    const { flash } = usePage().props;
    const [items, setItems] = useState([]);
    const lastFlashRef = useRef(null);

    const closeToast = useCallback((id) => {
        setItems((current) =>
            current.map((item) =>
                item.id === id ? { ...item, leaving: true } : item,
            ),
        );
    }, []);

    const removeToast = useCallback((id) => {
        setItems((current) => current.filter((item) => item.id !== id));
    }, []);

    const pushToast = useCallback((input) => {
        const resolved = resolveToast(input);
        if (!resolved.title && !resolved.message) return;
        toastSequence += 1;
        const id = `toast-${Date.now()}-${toastSequence}`;
        setItems((current) => [
            ...current.slice(-(MAX_TOASTS - 1)),
            { id, ...resolved, leaving: false },
        ]);
    }, []);

    // Flash dari server (setelah redirect Inertia).
    useEffect(() => {
        if (!flash?.success && !flash?.error) return;
        if (flash === lastFlashRef.current) return;
        lastFlashRef.current = flash;

        const successToast = normalizeFlash(flash.success, 'success');
        const errorToast = normalizeFlash(flash.error, 'error');
        if (successToast) pushToast(successToast);
        if (errorToast) pushToast(errorToast);
    }, [flash, pushToast]);

    // Toast yang dipicu dari klien (unduh, ekspor, aksi tanpa redirect).
    useEffect(() => {
        const handleClientToast = (event) => {
            pushToast(event.detail);
        };
        window.addEventListener(TOAST_EVENT, handleClientToast);
        return () =>
            window.removeEventListener(TOAST_EVENT, handleClientToast);
    }, [pushToast]);

    // Delegasi klik untuk semua tautan unduh berkas (respons file, bukan
    // redirect Inertia) sehingga toast T01 tetap muncul.
    useEffect(() => {
        const handleDocumentClick = (event) => {
            if (event.defaultPrevented || event.button !== 0) return;
            const anchor = event.target.closest?.('a[href]');
            if (!anchor) return;
            const href = anchor.getAttribute('href') ?? '';
            if (href.includes('/unduh')) {
                pushToast({ variant: 'download' });
            }
        };
        document.addEventListener('click', handleDocumentClick);
        return () =>
            document.removeEventListener('click', handleDocumentClick);
    }, [pushToast]);

    if (typeof document === 'undefined') return null;

    return createPortal(
        <div
            aria-live="polite"
            aria-atomic="false"
            className="pointer-events-none fixed inset-x-3 bottom-3 z-[100] flex flex-col items-stretch gap-1.5 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[min(340px,calc(100vw-2rem))]"
        >
            <AnimatePresence initial={false}>
                {items.map((item) => (
                    <ToastItem
                        key={item.id}
                        item={item}
                        onClose={closeToast}
                        onExited={removeToast}
                    />
                ))}
            </AnimatePresence>
        </div>,
        document.body,
    );
}
