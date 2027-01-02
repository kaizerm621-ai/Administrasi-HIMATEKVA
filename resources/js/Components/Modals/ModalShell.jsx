import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';

export default function ModalShell({
    open,
    onClose,
    title,
    subtitle,
    children,
    maxWidth = 'max-w-lg',
    panelClassName = '',
    bodyClassName = '',
}) {
    useEffect(() => {
        if (!open) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose?.();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="fixed inset-0 bg-[#0F2357]/45 backdrop-blur-[2px]"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 6 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className={`relative flex w-full ${maxWidth} flex-col overflow-hidden app-card p-6 shadow-[0_24px_60px_-24px_rgba(15,35,87,0.45)] max-h-[90vh] ${panelClassName}`.trim()}
                    >
                        <div className="flex shrink-0 items-start justify-between gap-4">
                            <div className="min-w-0">
                                <h3 className="text-base font-bold tracking-tight text-slate-900">
                                    {title}
                                </h3>
                                {subtitle && (
                                    <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-600 transition hover:bg-slate-200 hover:text-slate-800 active:scale-[0.96]"
                                aria-label="Tutup modal"
                            >
                                &times;
                            </button>
                        </div>
                        <div
                            className={`mt-4 min-h-0 flex-1 ${bodyClassName || 'overflow-y-auto'}`.trim()}
                        >
                            {children}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
