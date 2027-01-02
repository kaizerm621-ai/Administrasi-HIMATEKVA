import { useEffect, useRef, useState } from 'react';

const SESSION_DISMISS_KEY = 'himatekva_pwa_dismissed';

export default function InstallPwaBanner() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isIos, setIsIos] = useState(false);
    const [eligible, setEligible] = useState(false);
    const [rendered, setRendered] = useState(false);
    const [visible, setVisible] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [installing, setInstalling] = useState(false);

    const appearTimerRef = useRef(null);
    const autoDismissTimerRef = useRef(null);
    const unmountTimerRef = useRef(null);
    const remainingMsRef = useRef(8000);
    const lastStartRef = useRef(null);

    const clearAllTimers = () => {
        if (appearTimerRef.current) clearTimeout(appearTimerRef.current);
        if (autoDismissTimerRef.current) clearTimeout(autoDismissTimerRef.current);
        if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current);
    };

    const dismissBanner = (saveSession = true) => {
        clearAllTimers();
        setVisible(false);
        if (saveSession && typeof window !== 'undefined') {
            sessionStorage.setItem(SESSION_DISMISS_KEY, 'true');
        }
        unmountTimerRef.current = setTimeout(() => {
            setRendered(false);
            setEligible(false);
        }, 300);
    };

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;

        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;

        if (isStandalone || sessionStorage.getItem(SESSION_DISMISS_KEY) === 'true') {
            return undefined;
        }

        const ua = window.navigator.userAgent || '';
        const iosDevice = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
        if (iosDevice) {
            setIsIos(true);
            setEligible(true);
        }

        const handleBeforeInstall = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setEligible(true);
        };

        const handleAppInstalled = () => {
            setDeferredPrompt(null);
            dismissBanner(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleAppInstalled);
            clearAllTimers();
        };
    }, []);

    // Muncul halus 1 detik setelah beforeinstallprompt / deteksi iOS
    useEffect(() => {
        if (!eligible) return undefined;

        appearTimerRef.current = setTimeout(() => {
            remainingMsRef.current = 8000;
            setRendered(true);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setVisible(true));
            });
        }, 1000);

        return () => {
            if (appearTimerRef.current) clearTimeout(appearTimerRef.current);
        };
    }, [eligible]);

    // Auto-dismiss 8 detik dengan jeda saat hover
    useEffect(() => {
        if (!visible) return undefined;

        if (hovered) {
            if (autoDismissTimerRef.current) {
                clearTimeout(autoDismissTimerRef.current);
                autoDismissTimerRef.current = null;
            }
            if (lastStartRef.current !== null) {
                const elapsed = Date.now() - lastStartRef.current;
                remainingMsRef.current = Math.max(500, remainingMsRef.current - elapsed);
                lastStartRef.current = null;
            }
            return undefined;
        }

        lastStartRef.current = Date.now();
        autoDismissTimerRef.current = setTimeout(() => {
            dismissBanner(true);
        }, remainingMsRef.current);

        return () => {
            if (autoDismissTimerRef.current) {
                clearTimeout(autoDismissTimerRef.current);
            }
        };
    }, [visible, hovered]);

    const handleInstall = async () => {
        if (!deferredPrompt || installing) return;
        setInstalling(true);
        try {
            await deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if (choice?.outcome === 'accepted') {
                setDeferredPrompt(null);
                dismissBanner(true);
            }
        } catch {
            // Abaikan error jika prompt dibatalkan browser
        } finally {
            setInstalling(false);
        }
    };

    if (!rendered || (!deferredPrompt && !isIos)) {
        return null;
    }

    return (
        <aside
            aria-label="Pasang Aplikasi PWA"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={`fixed bottom-5 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 font-sans text-slate-900 shadow-xl backdrop-blur-md transition-all duration-300 ease-out motion-reduce:transition-none ${
                visible
                    ? 'translate-y-0 opacity-100'
                    : 'pointer-events-none translate-y-4 opacity-0'
            }`}
        >
            <div className="flex items-center gap-3">
                <img
                    src="/icons/icon-192x192.png"
                    alt="HIMATEKVA"
                    width={38}
                    height={38}
                    className="h-9 w-9 shrink-0 rounded-xl border border-slate-200/70 bg-[#07122e] object-contain p-0.5"
                />

                <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">
                        Pasang Administrasi HIMATEKVA
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                        {deferredPrompt
                            ? 'Akses cepat persuratan & arsip dari layar utama.'
                            : 'Ketuk Bagikan lalu pilih Tambah ke Layar Utama.'}
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    {deferredPrompt && (
                        <button
                            type="button"
                            disabled={installing}
                            onClick={handleInstall}
                            className="inline-flex items-center justify-center rounded-xl bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#2563EB] active:scale-[0.98] disabled:opacity-60"
                        >
                            {installing ? 'Memasang...' : 'Pasang'}
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => dismissBanner(true)}
                        aria-label="Tutup pemberitahuan"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-base font-medium text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700"
                    >
                        &times;
                    </button>
                </div>
            </div>
        </aside>
    );
}
