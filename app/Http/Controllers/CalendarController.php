<?php

namespace App\Http\Controllers;

use App\Models\IncomingLetter;
use App\Models\Period;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $activePeriod = Period::where('status', 'aktif')->first();

        $events = ($user && $user->canViewIncomingLetters($activePeriod))
            ? IncomingLetter::query()
                ->when($activePeriod, fn ($q) => $q->where('period_id', $activePeriod->id))
                ->whereNotNull('event_date')
                ->orderBy('event_date')
                ->orderBy('event_time')
                ->get()
                ->map(fn (IncomingLetter $incoming) => [
                    'id' => 'incoming-'.$incoming->id,
                    'source' => 'surat_masuk',
                    'source_label' => 'Surat Masuk',
                    'perihal' => $incoming->perihal,
                    'nomor' => $incoming->nomor_asal,
                    'event_date' => $incoming->event_date->toDateString(),
                    'event_time' => $incoming->event_time,
                    'event_location' => $incoming->event_location,
                    'counterparty' => $incoming->pengirim,
                    'ics_url' => route('persuratan.incoming.calendar', $incoming->id),
                    'detail_url' => route('persuratan.index', ['tab' => 'surat_masuk']),
                ])
                ->values()
            : collect();

        return Inertia::render('Kalender/Index', [
            'events' => $events,
            'activePeriodName' => $activePeriod?->nama ?? '2026/2027',
            'todayIso' => now('Asia/Makassar')->toDateString(),
        ]);
    }
}
