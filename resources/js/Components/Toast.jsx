import { usePage } from '@inertiajs/react';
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
        if (timerRef.current === null) return;
        remainingRef.current = Math.max(
            400,
            remainingRef.current - (Date.now() - startedAtRef.current),
        );
        clearTimer();
    };

    const resume = () => {
        if (!item.leaving) startTimer(remainingRef.current);
    };

    const visible = entered && !leaving;

    return (
        <div
            role={item.tone === 'error' ? 'alert' : 'status'}
            onMouseEnter={pause}
            onMouseLeave={resume}
            onFocusCapture={pause}
            onBlurCapture={resume}
            className={`pointer-events-auto relative flex w-full items-center gap-2.5 rounded-2xl bg-[#0B1120] py-3 pl-3.5 pr-2.5 shadow-[0_20px_50px_-16px_rgba(2,6,23,0.65)] ring-1 ring-white/10 transition-all duration-200 ease-out motion-reduce:transition-none sm:gap-3 sm:py-3.5 sm:pl-4 sm:pr-3 ${
                visible
                    ? 'translate-y-0 scale-100 opacity-100'
                    : 'translate-y-3 scale-[0.98] opacity-0 sm:translate-x-5 sm:translate-y-0'
            }`}
        >
            {item.tone === 'green-check' ? (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#22C55E] shadow-[0_6px_14px_-4px_rgba(34,197,94,0.7)]">
                    <CheckIcon className="h-4 w-4 text-white" />
                </span>
            ) : item.tone === 'error' ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-extrabold text-rose-400 ring-1 ring-rose-500/30">
                    !
                </span>
            ) : (
                <CheckIcon className="h-5 w-5 shrink-0 text-white" />
            )}

            <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold leading-snug tracking-tight text-white sm:text-sm">
                    {item.title}
                </p>
                {item.message ? (
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-400 sm:text-[11.5px]">
                        {item.message}
                    </p>
                ) : null}
            </div>

            {item.closeStyle === 'plain' ? (
                <button
                    type="button"
                    onClick={() => onClose(item.id)}
                    aria-label="Tutup notifikasi"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                    <CloseIcon className="h-4 w-4" />
                </button>
            ) : (
                <button
                    type="button"
                    onClick={() => onClose(item.id)}
                    aria-label="Tutup notifikasi"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-white transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-95"
                >
                    <CloseIcon className="h-4 w-4" />
                </button>
            )}
        </div>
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
            className="pointer-events-none fixed inset-x-3 bottom-3 z-[100] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[min(420px,calc(100vw-2.5rem))]"
        >
            {items.map((item) => (
                <ToastItem
                    key={item.id}
                    item={item}
                    onClose={closeToast}
                    onExited={removeToast}
                />
            ))}
        </div>,
        document.body,
    );
}
