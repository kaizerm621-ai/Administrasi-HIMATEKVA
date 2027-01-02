import { buildGoogleCalendarUrl } from '@/Components/CalendarActionMenu';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const MONTH_NAMES = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function formatDateId(isoDate) {
    if (!isoDate) return '—';
    const d = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
}

function getUrgencyStyles(isoDate, todayIso, hasEvents) {
    if (!hasEvents) {
        return {
            cell: 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/70',
            dayText: 'text-slate-700',
        };
    }

    const targetMs = new Date(`${isoDate}T00:00:00Z`).getTime();
    const todayMs = new Date(`${todayIso}T00:00:00Z`).getTime();
    const diffDays = Math.round((targetMs - todayMs) / 86400000);

    if (diffDays < 0) {
        return {
            cell: 'border-slate-200 bg-slate-50 hover:border-slate-300',
            dayText: 'text-slate-400',
        };
    }
    if (diffDays <= 3) {
        return {
            cell: 'border-rose-300 bg-rose-50 hover:border-rose-400',
            dayText: 'text-rose-700 font-semibold',
        };
    }
    if (diffDays <= 7) {
        return {
            cell: 'border-amber-300 bg-amber-50 hover:border-amber-400',
            dayText: 'text-amber-700 font-semibold',
        };
    }

    return {
        cell: 'border-emerald-300 bg-emerald-50 hover:border-emerald-400',
        dayText: 'text-emerald-700 font-semibold',
    };
}

export default function KalenderIndex({
    events = [],
    activePeriodName = '2026/2027',
    todayIso = new Date().toISOString().slice(0, 10),
}) {
    const initialDate = new Date(`${todayIso}T00:00:00`);
    const [viewYear, setViewYear] = useState(initialDate.getFullYear());
    const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
    const [selectedDate, setSelectedDate] = useState(todayIso);

    const eventsByDate = useMemo(() => {
        const map = {};
        for (const ev of events) {
            if (!map[ev.event_date]) map[ev.event_date] = [];
            map[ev.event_date].push(ev);
        }
        return map;
    }, [events]);

    const calendarCells = useMemo(() => {
        const firstDay = new Date(viewYear, viewMonth, 1);
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        // Monday-start index (0 = Mon ... 6 = Sun)
        const startOffset = (firstDay.getDay() + 6) % 7;

        const cells = [];
        for (let i = 0; i < startOffset; i += 1) {
            cells.push({ key: `empty-start-${i}`, empty: true });
        }
        for (let day = 1; day <= daysInMonth; day += 1) {
            const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            cells.push({
                key: iso,
                empty: false,
                day,
                iso,
                items: eventsByDate[iso] ?? [],
            });
        }
        const trailing = (7 - (cells.length % 7)) % 7;
        for (let i = 0; i < trailing; i += 1) {
            cells.push({ key: `empty-end-${i}`, empty: true });
        }
        return cells;
    }, [viewYear, viewMonth, eventsByDate]);

    const goPrevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const goNextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const goToday = () => {
        const d = new Date(`${todayIso}T00:00:00`);
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
        setSelectedDate(todayIso);
    };

    const selectedEvents = eventsByDate[selectedDate] ?? [];

    const monthEvents = useMemo(() => {
        const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
        return events.filter((ev) => ev.event_date?.startsWith(prefix));
    }, [events, viewYear, viewMonth]);

    return (
        <AuthenticatedLayout>
            <Head title="Aktivitas - HIMATEKVA" />

            {/* Header */}
            <div className="app-page-header">
                <div>
                    <h1 className="app-page-title">Aktivitas</h1>
                    <p className="app-page-subtitle">
                        Kalender jadwal undangan dan agenda dari surat masuk periode {activePeriodName}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-800">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        Surat Masuk
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-700">
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                        &le; 3 Hari (Dekat)
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-700">
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        4&ndash;7 Hari
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        &gt; 7 Hari (Masih lama)
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Calendar Grid */}
                <div className="app-card p-4 sm:p-6 lg:col-span-8">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-base font-bold text-slate-900">
                            {MONTH_NAMES[viewMonth]} {viewYear}
                        </h2>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={goPrevMonth}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                &larr; Bulan Sebelumnya
                            </button>
                            <button
                                type="button"
                                onClick={goToday}
                                className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-blue-100"
                            >
                                Hari Ini
                            </button>
                            <button
                                type="button"
                                onClick={goNextMonth}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Bulan Berikutnya &rarr;
                            </button>
                        </div>
                    </div>

                    {/* Weekday Header */}
                    <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {WEEKDAYS.map((day) => (
                            <div key={day} className="py-1.5">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="mt-1 grid grid-cols-7 gap-1.5">
                        {calendarCells.map((cell) => {
                            if (cell.empty) {
                                return (
                                    <div
                                        key={cell.key}
                                        className="min-h-[68px] rounded-xl bg-slate-50/50 sm:min-h-[84px]"
                                    />
                                );
                            }

                            const isSelected = cell.iso === selectedDate;
                            const isToday = cell.iso === todayIso;
                            const urgency = getUrgencyStyles(cell.iso, todayIso, cell.items.length > 0);

                            return (
                                <button
                                    key={cell.key}
                                    type="button"
                                    onClick={() => setSelectedDate(cell.iso)}
                                    className={`flex min-h-[68px] flex-col items-start justify-between rounded-xl border p-1.5 text-left transition-all duration-150 sm:min-h-[84px] sm:p-2 ${urgency.cell} ${
                                        isSelected
                                            ? 'ring-2 ring-[#3B82F6] ring-offset-1'
                                            : ''
                                    }`}
                                >
                                    <span
                                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                                            isToday
                                                ? 'bg-[#2563EB] text-white'
                                                : urgency.dayText
                                        }`}
                                    >
                                        {cell.day}
                                    </span>

                                    {cell.items.length > 0 && (
                                        <div className="mt-1 w-full space-y-1">
                                            {cell.items.slice(0, 2).map((ev) => (
                                                <div
                                                    key={ev.id}
                                                    className={`hidden truncate rounded px-1.5 py-0.5 text-[10px] font-semibold sm:block ${
                                                        ev.source === 'surat_masuk'
                                                            ? 'bg-amber-100/90 text-amber-800'
                                                            : 'bg-blue-100/90 text-blue-800'
                                                    }`}
                                                >
                                                    {ev.event_time ? `${ev.event_time} ` : ''}
                                                    {ev.perihal}
                                                </div>
                                            ))}
                                            <div className="flex flex-wrap gap-1 sm:hidden">
                                                {cell.items.slice(0, 3).map((ev) => (
                                                    <span
                                                        key={ev.id}
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            ev.source === 'surat_masuk'
                                                                ? 'bg-amber-500'
                                                                : 'bg-[#3B82F6]'
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                            {cell.items.length > 2 && (
                                                <div className="hidden text-[10px] font-semibold text-slate-500 sm:block">
                                                    +{cell.items.length - 2} lainnya
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Selected Date Detail Panel */}
                <div className="app-card p-5 lg:col-span-4">
                    <div className="border-b border-slate-100 pb-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Agenda Tanggal Dipilih
                        </p>
                        <h3 className="mt-1 text-sm font-bold text-slate-900">
                            {formatDateId(selectedDate)}
                        </h3>
                    </div>

                    {selectedEvents.length === 0 ? (
                        <div className="py-10 text-center">
                            <p className="text-xs font-semibold text-slate-700">
                                Tidak ada kegiatan terjadwal
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Pilih tanggal bertanda biru atau amber untuk melihat detail jadwal surat.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {selectedEvents.map((ev) => {
                                const googleUrl = buildGoogleCalendarUrl({
                                    title: ev.perihal,
                                    eventDate: ev.event_date,
                                    eventTime: ev.event_time,
                                    location: ev.event_location,
                                    description: `Nomor: ${ev.nomor}\nPihak: ${ev.counterparty}`,
                                });

                                return (
                                    <div
                                        key={ev.id}
                                        className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                    ev.source === 'surat_masuk'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-blue-100 text-blue-700'
                                                }`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        ev.source === 'surat_masuk'
                                                            ? 'bg-amber-500'
                                                            : 'bg-[#3B82F6]'
                                                    }`}
                                                />
                                                {ev.source_label}
                                            </span>
                                            <span className="font-mono text-[11px] font-semibold text-slate-600">
                                                {ev.event_time ? `${ev.event_time} WITA` : 'Seharian'}
                                            </span>
                                        </div>

                                        <h4 className="mt-2 text-xs font-bold leading-snug text-slate-900">
                                            {ev.perihal}
                                        </h4>
                                        <p className="mt-1 font-mono text-[11px] text-slate-600">
                                            {ev.nomor}
                                        </p>
                                        {ev.event_location && (
                                            <p className="mt-1 text-xs text-slate-600">
                                                Lokasi: {ev.event_location}
                                            </p>
                                        )}

                                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-2.5">
                                            <a
                                                href={googleUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="rounded-lg bg-[#3B82F6] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2563EB]"
                                            >
                                                Google Calendar
                                            </a>
                                            <a
                                                href={ev.ics_url}
                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                            >
                                                Unduh .ics
                                            </a>
                                            <Link
                                                href={ev.detail_url}
                                                className="ml-auto text-[11px] font-semibold text-[#2563EB] hover:underline"
                                            >
                                                Detail &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Daftar Ringkas Agenda Bulan Ini (Mobile-Friendly) */}
            <div className="app-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                        <h2 className="text-sm font-bold text-slate-900">
                            Daftar Agenda Bulan {MONTH_NAMES[viewMonth]} {viewYear}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Ringkasan jadwal kegiatan agar mudah dibaca pada perangkat seluler.
                        </p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                        {monthEvents.length} agenda
                    </span>
                </div>

                {monthEvents.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/60 px-4 py-4 text-center text-xs text-slate-500">
                        Belum ada agenda kegiatan yang tercatat pada bulan {MONTH_NAMES[viewMonth]} {viewYear}.
                    </p>
                ) : (
                    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                        {monthEvents.map((ev) => {
                            const googleUrl = buildGoogleCalendarUrl({
                                title: ev.perihal,
                                eventDate: ev.event_date,
                                eventTime: ev.event_time,
                                location: ev.event_location,
                                description: `Nomor: ${ev.nomor}\nPihak: ${ev.counterparty}`,
                            });

                            return (
                                <div
                                    key={`list-${ev.id}`}
                                    className="app-card-interactive flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                    ev.source === 'surat_masuk'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-blue-100 text-blue-700'
                                                }`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        ev.source === 'surat_masuk'
                                                            ? 'bg-amber-500'
                                                            : 'bg-[#3B82F6]'
                                                    }`}
                                                />
                                                {ev.source_label}
                                            </span>
                                            <span className="font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                                                {ev.event_date} &middot;{' '}
                                                {ev.event_time ? `${ev.event_time} WITA` : 'Seharian'}
                                            </span>
                                        </div>

                                        <h3 className="mt-2 text-xs font-bold leading-snug text-slate-900">
                                            {ev.perihal}
                                        </h3>
                                        <p className="mt-1 font-mono text-[11px] text-slate-500">
                                            {ev.nomor}
                                        </p>
                                        {ev.event_location && (
                                            <p className="mt-1 text-xs text-slate-600">
                                                Lokasi: {ev.event_location}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                                        <a
                                            href={googleUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-lg bg-[#3B82F6] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2563EB]"
                                        >
                                            Simpan ke Google Calendar
                                        </a>
                                        <a
                                            href={ev.ics_url}
                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                        >
                                            Unduh .ics
                                        </a>
                                        <Link
                                            href={ev.detail_url}
                                            className="ml-auto text-[11px] font-semibold text-[#2563EB] hover:underline"
                                        >
                                            Lihat Detail Surat &rarr;
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
