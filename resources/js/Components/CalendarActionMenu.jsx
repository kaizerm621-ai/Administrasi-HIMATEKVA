import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export function buildGoogleCalendarUrl({
    title,
    eventDate,
    eventTime,
    location,
    description,
}) {
    if (!eventDate) return '#';

    const cleanDate = String(eventDate).slice(0, 10).replace(/-/g, '');
    let datesParam = `${cleanDate}/${cleanDate}`;

    if (eventTime) {
        const normalized = String(eventTime).trim().replace('.', ':');
        const match = normalized.match(/^([01]?\d|2[0-3]):([0-5]\d)/);
        if (match) {
            const startHour = Number(match[1]);
            const startMin = match[2];
            const endHour = (startHour + 2) % 24;
            const startStr = `${cleanDate}T${String(startHour).padStart(2, '0')}${startMin}00`;
            const endDateObj = new Date(`${String(eventDate).slice(0, 10)}T00:00:00`);
            if (startHour + 2 >= 24) {
                endDateObj.setDate(endDateObj.getDate() + 1);
            }
            const endDateStr = endDateObj.toISOString().slice(0, 10).replace(/-/g, '');
            const endStr = `${endDateStr}T${String(endHour).padStart(2, '0')}${startMin}00`;
            datesParam = `${startStr}/${endStr}`;
        }
    } else {
        const nextDay = new Date(`${String(eventDate).slice(0, 10)}T00:00:00`);
        nextDay.setDate(nextDay.getDate() + 1);
        datesParam = `${cleanDate}/${nextDay.toISOString().slice(0, 10).replace(/-/g, '')}`;
    }

    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: `[HIMATEKVA] ${title || 'Agenda Kegiatan'}`,
        dates: datesParam,
        ctz: 'Asia/Makassar',
        location: location || 'Sekretariat HIMATEKVA FKIP UNSULBAR',
        details: description || '',
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function CalendarActionMenu({
    title,
    eventDate,
    eventTime,
    location,
    description,
    icsUrl,
    compact = false,
}) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const onDocClick = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onDocClick);
        return () => document.removeEventListener('mousedown', onDocClick);
    }, [open]);

    if (!eventDate) return null;

    const googleUrl = buildGoogleCalendarUrl({
        title,
        eventDate,
        eventTime,
        location,
        description,
    });

    return (
        <div ref={wrapRef} className="relative inline-block">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className={
                    compact
                        ? 'inline-flex items-center gap-1 font-semibold text-emerald-700 transition-colors duration-150 hover:text-emerald-800'
                        : 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-semibold text-emerald-700 transition-all duration-150 hover:bg-emerald-100 active:scale-[0.98]'
                }
            >
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Simpan ke Kalender</span>
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 4 }}
                        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 font-sans shadow-lg"
                    >
                        <a
                            href={googleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
                        >
                            <span>Google Calendar</span>
                        </a>
                        {icsUrl && (
                            <a
                                href={icsUrl}
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                            >
                                <span>Unduh .ics</span>
                            </a>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
