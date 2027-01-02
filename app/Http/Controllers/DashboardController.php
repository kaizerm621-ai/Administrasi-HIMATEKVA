<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\IncomingLetter;
use App\Models\Letter;
use App\Models\NumberSequence;
use App\Models\OrganizationStructure;
use App\Models\Period;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $activePeriod = Period::where('status', 'aktif')->first();
        $targetYear = (int) now()->year;
        $assignment = $user?->activeAssignment($activePeriod);
        $role = $user?->activeRole($activePeriod);
        $isAdminOrKetua = $user && ($user->isActiveAdmin($activePeriod) || $role === 'ketua');

        $baseQuery = Letter::query()
            ->when($activePeriod, fn ($q) => $q->where('period_id', $activePeriod->id))
            ->when(! $isAdminOrKetua && $user, function ($q) use ($user, $assignment, $role) {
                if ($role === 'sekretaris_panitia') {
                    $q->where('lingkup', 'kepanitiaan');
                }

                $q->where(function ($sub) use ($user, $assignment, $role) {
                    $sub->where('creator_id', $user->id);

                    if ($assignment?->unit_id) {
                        $sub->orWhereHas('request', fn ($rq) => $rq->where('unit_id', $assignment->unit_id));
                    }

                    if ($role === 'bendahara') {
                        $sub->orWhere('klasifikasi', 'keuangan');
                    }
                });
            });

        // 1. 4 KPI Cards
        $suratDiajukan = (clone $baseQuery)->where('status', 'Diajukan')->count();
        $suratBernomor = (clone $baseQuery)->where('status', 'Bernomor')->count();
        $perluRevisiLewatBatas = (clone $baseQuery)
            ->where(function ($query) {
                $query->where('status', 'Perlu Revisi')
                    ->orWhere(function ($sub) {
                        $sub->whereIn('status', ['Diajukan', 'Bernomor'])
                            ->where('updated_at', '<', now()->subHours(48));
                    });
            })
            ->count();

        $diarsipkanBulanIni = (clone $baseQuery)
            ->where('status', 'Diarsipkan')
            ->whereMonth('updated_at', now()->month)
            ->whereYear('updated_at', now()->year)
            ->count();

        $prevMonthDate = now()->subMonth();
        $diarsipkanBulanLalu = (clone $baseQuery)
            ->where('status', 'Diarsipkan')
            ->whereMonth('updated_at', $prevMonthDate->month)
            ->whereYear('updated_at', $prevMonthDate->year)
            ->count();

        if ($diarsipkanBulanLalu > 0) {
            $diffPercent = (int) round((($diarsipkanBulanIni - $diarsipkanBulanLalu) / $diarsipkanBulanLalu) * 100);
            $trendLabel = ($diffPercent >= 0 ? '+' : '').$diffPercent.'% dibanding bulan lalu';
        } else {
            $trendLabel = $diarsipkanBulanIni > 0
                ? '+'.$diarsipkanBulanIni.' arsip baru bulan ini'
                : 'Belum ada arsip bulan ini';
        }

        // 2. Number sequences A-E + cancelled counts
        $sequences = NumberSequence::where('tahun', $targetYear)
            ->get()
            ->keyBy('kode_jenis');

        $maxLetterUrutanByCategory = Letter::query()
            ->whereYear('tanggal', $targetYear)
            ->whereNotNull('urutan')
            ->selectRaw('category_id, MAX(urutan) as max_urutan')
            ->groupBy('category_id')
            ->pluck('max_urutan', 'category_id');

        $cancelledByCategory = (clone $baseQuery)
            ->where('status', 'Dibatalkan')
            ->selectRaw('category_id, COUNT(*) as total')
            ->groupBy('category_id')
            ->pluck('total', 'category_id');

        $shortNames = [
            'A' => 'Internal',
            'B' => 'Eksternal',
            'C' => 'Tugas',
            'D' => 'Sertifikat',
            'E' => 'SK',
        ];

        $listNames = [
            'A' => 'Internal',
            'B' => 'Eksternal',
            'C' => 'Tugas/Mandat',
            'D' => 'Sertifikat',
            'E' => 'Keputusan',
        ];

        $letterSequences = Category::orderBy('kode')
            ->get()
            ->map(function (Category $category) use ($sequences, $maxLetterUrutanByCategory, $cancelledByCategory, $targetYear, $shortNames, $listNames) {
                $seq = $sequences->get($category->kode);
                $seqLast = (int) ($seq?->urutan_terakhir ?? 0);
                $letterLast = (int) ($maxLetterUrutanByCategory[$category->id] ?? 0);
                $lastNumber = max($seqLast, $letterLast);

                return [
                    'kode' => $category->kode,
                    'nama' => $category->nama,
                    'short_name' => $shortNames[$category->kode] ?? $category->nama,
                    'list_name' => $listNames[$category->kode] ?? $category->nama,
                    'tahun' => $seq?->tahun ?? $targetYear,
                    'urutan_terakhir' => $lastNumber,
                    'formatted_last' => $category->kode.'.'.str_pad((string) $lastNumber, 3, '0', STR_PAD_LEFT),
                    'cancelled_count' => (int) ($cancelledByCategory[$category->id] ?? 0),
                ];
            });

        // 3. Antrean Surat & Lama Menunggu
        $letterQueue = (clone $baseQuery)
            ->whereIn('status', ['Diajukan', 'Bernomor', 'Perlu Revisi', 'Draf'])
            ->orderBy('updated_at')
            ->limit(10)
            ->get()
            ->map(function (Letter $letter) {
                $hours = (int) $letter->updated_at->diffInHours(now());
                $days = intdiv($hours, 24);
                $isOverdue = $hours > 48 && in_array($letter->status, ['Diajukan', 'Bernomor'], true);

                if ($days >= 1) {
                    $waitingLabel = $days.' hari'.($isOverdue ? ' (Lewat batas)' : '');
                } elseif ($hours >= 1) {
                    $waitingLabel = $hours.' jam';
                } else {
                    $waitingLabel = 'Baru saja';
                }

                return [
                    'id' => $letter->id,
                    'perihal' => $letter->perihal,
                    'nomor' => $letter->nomor ?? 'Belum bernomor',
                    'lingkup' => $letter->lingkup === 'kepanitiaan' ? 'Panitia' : 'Himpunan',
                    'status' => $letter->status,
                    'waiting_label' => $waitingLabel,
                    'is_overdue' => $isOverdue,
                ];
            });

        // 4. Log Aktivitas Terbaru
        $recentLogs = AuditLog::with('user')
            ->orderByDesc('waktu')
            ->limit(5)
            ->get()
            ->map(function (AuditLog $log) {
                $minutes = (int) $log->waktu->diffInMinutes(now());
                if ($minutes < 60) {
                    $relativeTime = max(1, $minutes).' mnt';
                } elseif ($minutes < 1440) {
                    $relativeTime = intdiv($minutes, 60).' jam';
                } elseif ($minutes < 2880) {
                    $relativeTime = 'Kemarin';
                } else {
                    $relativeTime = intdiv($minutes, 1440).' hari';
                }

                return [
                    'id' => $log->id,
                    'user_name' => $log->user?->name ?? 'Sistem',
                    'aksi' => $log->aksi,
                    'objek' => $log->objek,
                    'relative_time' => $relativeTime,
                ];
            });

        $structurePeriod = $activePeriod ?? Period::where('nama', '2026/2027')->first();
        $pengurusCount = $structurePeriod
            ? OrganizationStructure::where('period_id', $structurePeriod->id)
                ->where('kategori', '!=', 'MPK')
                ->count()
            : 0;
        $mpkCount = $structurePeriod
            ? OrganizationStructure::where('period_id', $structurePeriod->id)
                ->where('kategori', 'MPK')
                ->count()
            : 0;

        $todayWita = now('Asia/Makassar')->toDateString();
        $endWindowWita = now('Asia/Makassar')->addDays(14)->toDateString();

        $upcomingEvents = ($user && $user->canViewIncomingLetters($activePeriod))
            ? IncomingLetter::query()
                ->when($activePeriod, fn ($q) => $q->where('period_id', $activePeriod->id))
                ->whereNotNull('event_date')
                ->whereBetween('event_date', [$todayWita, $endWindowWita])
                ->orderBy('event_date')
                ->orderBy('event_time')
                ->limit(4)
                ->get()
                ->map(fn (IncomingLetter $incoming) => [
                    'id' => 'incoming-'.$incoming->id,
                    'source' => 'surat_masuk',
                    'perihal' => $incoming->perihal,
                    'nomor' => $incoming->nomor_asal,
                    'event_date' => $incoming->event_date->toDateString(),
                    'event_time' => $incoming->event_time,
                    'event_location' => $incoming->event_location,
                ])
                ->values()
            : collect();

        return Inertia::render('Dashboard', [
            'kpis' => [
                'surat_diajukan' => $suratDiajukan,
                'surat_bernomor' => $suratBernomor,
                'perlu_revisi_lewat_batas' => $perluRevisiLewatBatas,
                'diarsipkan_bulan_ini' => $diarsipkanBulanIni,
                'trend_label' => $trendLabel,
            ],
            'structureStats' => [
                'total' => $pengurusCount + $mpkCount,
                'pengurus' => $pengurusCount,
                'mpk' => $mpkCount,
            ],
            'targetYear' => $targetYear,
            'letterSequences' => $letterSequences,
            'letterQueue' => $letterQueue,
            'recentLogs' => $recentLogs,
            'upcomingEvents' => $upcomingEvents,
        ]);
    }
}
