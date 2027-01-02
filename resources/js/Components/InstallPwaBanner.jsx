import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

const DISMISS_KEY = 'himatekva_pwa_dismissed';

export default function InstallPwaBanner() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isIos, setIsIos] = useState(false);
    const [dismissed, setDismissed] = useState(true);
    const [installing, setInstalling] = useState(false);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;

        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;

        if (isStandalone) {
            return undefined;
        }

        const wasDismissed = localStorage.getItem(DISMISS_KEY) === 'true';
        setDismissed(wasDismissed);

        const ua = window.navigator.userAgent || '';
        const iosDevice = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
        if (iosDevice) {
            setIsIos(true);
        }

        const handleBeforeInstall = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        const handleAppInstalled = () => {
            setDeferredPrompt(null);
            setDismissed(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt || installing) return;
        setInstalling(true);
        try {
            await deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if (choice?.outcome === 'accepted') {
                setDeferredPrompt(null);
                setDismissed(true);
            }
        } catch {
            // Abaikan error jika prompt dibatalkan browser
        } finally {
            setInstalling(false);
        }
    };

    const handleDismiss = () => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(DISMISS_KEY, 'true');
        }
        setDismissed(true);
    };

    const canShow = !dismissed && (Boolean(deferredPrompt) || isIos);

    return (
        <AnimatePresence>
            {canShow && (
                <motion.aside
                    aria-label="Pasang Aplikasi PWA"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                    animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-slate-200/90 bg-white/95 p-3.5 font-sans text-slate-900 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.28)] backdrop-blur-md"
                >
                    <div className="flex items-start gap-3">
                        <img
                            src="/icons/icon-192x192.png"
                            alt="HIMATEKVA"
                            width={36}
                            height={36}
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200/70 bg-[#07122e] object-contain p-0.5"
                        />

                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-900">
                                Install Aplikasi HIMATEKVA
                            </p>

                            {deferredPrompt ? (
                                <>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                        Akses Persuratan dan Arsip Digital lebih cepat langsung dari layar utama.
                                    </p>
                                    <div className="mt-2.5 flex items-center gap-2">
                                        <button
                                            type="button"
                                            disabled={installing}
                                            onClick={handleInstall}
                                            className="inline-flex items-center justify-center rounded-lg bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#2563EB] active:scale-[0.98] disabled:opacity-60"
                                        >
                                            {installing ? 'Memasang...' : 'Install'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleDismiss}
                                            className="inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900"
                                        >
                                            Tutup
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                        Pasang aplikasi: ketuk ikon Bagikan lalu pilih Tambah ke Layar Utama.
                                    </p>
                                    <div className="mt-2 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={handleDismiss}
                                            className="inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900"
                                        >
                                            Tutup
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
}
