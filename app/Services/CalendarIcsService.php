<?php

namespace App\Services;

use Carbon\Carbon;
use Symfony\Component\HttpFoundation\Response;

class CalendarIcsService
{
    /**
     * Buat respons file .ics standar RFC 5545 untuk zona waktu WITA (Asia/Makassar).
     */
    public function download(
        string $uid,
        string $title,
        Carbon $eventDate,
        ?string $eventTime,
        ?string $location,
        string $description,
        string $filename
    ): Response {
        $tz = 'Asia/Makassar';
        $dtStamp = now('UTC')->format('Ymd\THis\Z');

        $parsedTime = $this->parseTime($eventTime);
        if ($parsedTime !== null) {
            $start = Carbon::createFromFormat(
                'Y-m-d H:i',
                $eventDate->format('Y-m-d').' '.$parsedTime,
                $tz
            );
            $end = (clone $start)->addHours(2);

            $dtStartLine = 'DTSTART;TZID='.$tz.':'.$start->format('Ymd\THis');
            $dtEndLine = 'DTEND;TZID='.$tz.':'.$end->format('Ymd\THis');
        } else {
            $start = $eventDate->copy();
            $end = $eventDate->copy()->addDay();

            $dtStartLine = 'DTSTART;VALUE=DATE:'.$start->format('Ymd');
            $dtEndLine = 'DTEND;VALUE=DATE:'.$end->format('Ymd');
        }

        $lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//HIMATEKVA FKIP UNSULBAR//Administrasi HIMATEKVA//ID',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VTIMEZONE',
            'TZID:Asia/Makassar',
            'BEGIN:STANDARD',
            'DTSTART:19700101T000000',
            'TZOFFSETFROM:+0800',
            'TZOFFSETTO:+0800',
            'TZNAME:WITA',
            'END:STANDARD',
            'END:VTIMEZONE',
            'BEGIN:VEVENT',
            'UID:'.$this->escapeText($uid),
            'DTSTAMP:'.$dtStamp,
            $dtStartLine,
            $dtEndLine,
            'SUMMARY:'.$this->escapeText('[HIMATEKVA] '.$title),
            'LOCATION:'.$this->escapeText($location ?: 'Sekretariat HIMATEKVA FKIP UNSULBAR'),
            'DESCRIPTION:'.$this->escapeText($description),
            'END:VEVENT',
            'END:VCALENDAR',
        ];

        $content = implode("\r\n", $lines)."\r\n";
        $safeName = preg_replace('/[^a-zA-Z0-9._-]/', '-', $filename) ?: 'agenda-himatekva.ics';

        return response($content, 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="'.$safeName.'"',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function parseTime(?string $rawTime): ?string
    {
        if (! $rawTime) {
            return null;
        }

        $normalized = str_replace('.', ':', trim($rawTime));
        if (preg_match('/^([01]?\d|2[0-3]):([0-5]\d)/', $normalized, $m)) {
            return str_pad($m[1], 2, '0', STR_PAD_LEFT).':'.$m[2];
        }

        return null;
    }

    private function escapeText(string $text): string
    {
        return str_replace(
            ['\\', ';', ',', "\r\n", "\n", "\r"],
            ['\\\\', '\;', '\,', '\n', '\n', '\n'],
            $text
        );
    }
}
