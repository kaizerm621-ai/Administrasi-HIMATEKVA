<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\IncomingLetter;
use App\Models\Letter;
use App\Models\NumberSequence;
use App\Models\Period;
use App\Models\User;
use Illuminate\Contracts\View\View;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $activePeriod = Period::where('status', 'aktif')->first();
        $defaultYear = $activePeriod?->mulai?->year ?? now()->year;

        $filters = [
            'tahun' => $request->input('tahun', (string) $defaultYear),
            'kode' => $request->input('kode', ''),
            'dari_tanggal' => $request->input('dari_tanggal', ''),
            'sampai_tanggal' => $request->input('sampai_tanggal', ''),
            'status' => $request->input('status', ''),
        ];

        $query = $this->buildFilteredQuery($filters);

        // KPI calculations on the selected year (ignoring status/kode filter so KPIs reflect year overview, or using year filter)
        $kpiBase = Letter::query()
            ->when($filters['tahun'] !== '' && $filters['tahun'] !== 'all', function (Builder $q) use ($filters) {
                $q->whereYear('tanggal', (int) $filters['tahun']);
            });

        $totalNomorTerbit = (clone $kpiBase)->whereNotNull('nomor')->count();
        $suratDiarsipkan = (clone $kpiBase)->where('status', 'Diarsipkan')->count();
        $dalamProsesRevisi = (clone $kpiBase)->whereIn('status', ['Diajukan', 'Bernomor', 'Perlu Revisi'])->count();
        $suratDibatalkan = (clone $kpiBase)->where('status', 'Dibatalkan')->count();

        $archivedPercent = $totalNomorTerbit > 0
            ? number_format(($suratDiarsipkan / $totalNomorTerbit) * 100, 1, ',', '.')
            : '0,0';

        $letters = $query
            ->with(['category'])
            ->orderByDesc('tanggal')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(function (Letter $letter) {
                return [
                    'id' => $letter->id,
                    'urutan' => $letter->urutan ? str_pad((string) $letter->urutan, 3, '0', STR_PAD_LEFT) : '—',
                    'nomor' => $letter->nomor ?? 'Belum bernomor',
                    'tanggal' => $letter->tanggal?->translatedFormat('d M Y') ?? '—',
                    'perihal' => $letter->perihal,
                    'nama_kegiatan' => $letter->nama_kegiatan,
                    'jalur' => $letter->lingkup === 'kepanitiaan' ? 'Panitia' : 'Himpunan',
                    'status' => $letter->status,
                    'kode' => $letter->category?->kode ?? '-',
                ];
            });

        $availableYears = NumberSequence::query()
            ->select('tahun')
            ->distinct()
            ->orderByDesc('tahun')
            ->pluck('tahun')
            ->map(fn ($y) => (string) $y)
            ->values();

        if (! $availableYears->contains((string) $defaultYear)) {
            $availableYears->prepend((string) $defaultYear);
        }

        $categories = Category::orderBy('kode')->get(['id', 'kode', 'nama']);

        return Inertia::render('LaporanAgenda/Index', [
            'filters' => $filters,
            'availableYears' => $availableYears,
            'categories' => $categories,
            'kpis' => [
                'total_nomor_terbit' => $totalNomorTerbit,
                'surat_diarsipkan' => $suratDiarsipkan,
                'archived_percent' => $archivedPercent,
                'dalam_proses_revisi' => $dalamProsesRevisi,
                'surat_dibatalkan' => $suratDibatalkan,
            ],
            'letters' => $letters,
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        return $this->streamAgendaCsv($request, 'csv');
    }

    public function exportXlsx(Request $request): StreamedResponse
    {
        // Fallback to Excel-compatible UTF-8 CSV stream when PhpSpreadsheet is not installed
        return $this->streamAgendaCsv($request, 'csv');
    }

    public function printView(Request $request): View
    {
        $activePeriod = Period::where('status', 'aktif')->first();
        $defaultYear = $activePeriod?->mulai?->year ?? now()->year;

        $filters = [
            'tahun' => $request->input('tahun', (string) $defaultYear),
            'kode' => $request->input('kode', ''),
            'dari_tanggal' => $request->input('dari_tanggal', ''),
            'sampai_tanggal' => $request->input('sampai_tanggal', ''),
            'status' => $request->input('status', ''),
        ];

        $letters = $this->buildFilteredQuery($filters)
            ->with('category')
            ->orderBy('tanggal')
            ->orderBy('id')
            ->get();

        $incomingLetters = ($filters['kode'] === '' && $filters['status'] === '')
            ? IncomingLetter::query()
                ->when($filters['tahun'] !== '' && $filters['tahun'] !== 'all', function (Builder $q) use ($filters) {
                    $q->whereYear('tanggal_terima', (int) $filters['tahun']);
                })
                ->when($filters['dari_tanggal'] !== '', function (Builder $q) use ($filters) {
                    $q->whereDate('tanggal_terima', '>=', $filters['dari_tanggal']);
                })
                ->when($filters['sampai_tanggal'] !== '', function (Builder $q) use ($filters) {
                    $q->whereDate('tanggal_terima', '<=', $filters['sampai_tanggal']);
                })
                ->orderBy('tanggal_terima')
                ->orderBy('id')
                ->get()
            : collect();

        $codeLabels = [
            'A' => 'Internal',
            'B' => 'Eksternal',
            'C' => 'Tugas/Mandat',
            'D' => 'Sertifikat',
            'E' => 'Keputusan',
        ];

        $recapByCode = collect($codeLabels)->map(function (string $label, string $kode) use ($letters) {
            $matching = $letters->filter(fn (Letter $l) => $l->category?->kode === $kode);
            return [
                'kode' => $kode,
                'label' => $label,
                'total' => $matching->count(),
                'cancelled' => $matching->where('status', 'Dibatalkan')->count(),
            ];
        })->values();

        $ketuaUmum = $activePeriod
            ? User::query()
                ->where('status', 'aktif')
                ->whereHas('assignments', fn (Builder $q) => $q
                    ->where('period_id', $activePeriod->id)
                    ->where('peran', 'ketua'))
                ->value('name')
            : null;

        $sekretarisUmum = $activePeriod
            ? User::query()
                ->where('status', 'aktif')
                ->whereHas('assignments', fn (Builder $q) => $q
                    ->where('period_id', $activePeriod->id)
                    ->where('peran', 'sekretaris_umum'))
                ->value('name')
            : null;

        return view('reports.buku-agenda-cetak', [
            'activePeriodName' => $activePeriod?->nama ?? '2026/2027',
            'filters' => $filters,
            'letters' => $letters,
            'incomingLetters' => $incomingLetters,
            'recapByCode' => $recapByCode,
            'totalCancelled' => $letters->where('status', 'Dibatalkan')->count(),
            'printedAtWita' => now('Asia/Makassar')->locale('id')->translatedFormat('d F Y, H:i').' WITA',
            'printedDateWita' => now('Asia/Makassar')->locale('id')->translatedFormat('d F Y'),
            'ketuaUmum' => $ketuaUmum ?? 'Ketua Umum HIMATEKVA',
            'sekretarisUmum' => $sekretarisUmum ?? 'Sekretaris Umum HIMATEKVA',
        ]);
    }

    private function streamAgendaCsv(Request $request, string $extension): StreamedResponse
    {
        $activePeriod = Period::where('status', 'aktif')->first();
        $defaultYear = $activePeriod?->mulai?->year ?? now()->year;

        $filters = [
            'tahun' => $request->input('tahun', (string) $defaultYear),
            'kode' => $request->input('kode', ''),
            'dari_tanggal' => $request->input('dari_tanggal', ''),
            'sampai_tanggal' => $request->input('sampai_tanggal', ''),
            'status' => $request->input('status', ''),
        ];

        $rows = $this->buildFilteredQuery($filters)
            ->with('category')
            ->orderByDesc('tanggal')
            ->orderByDesc('id')
            ->get();

        $filename = 'buku-agenda-himatekva-'.($filters['tahun'] ?: 'semua').'.'.$extension;

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM so Microsoft Excel opens Indonesian characters cleanly
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['No. Urut', 'Kode', 'Nomor Surat', 'Tanggal', 'Perihal', 'Kegiatan', 'Jalur', 'Status']);

            foreach ($rows as $letter) {
                fputcsv($handle, [
                    $letter->urutan ? str_pad((string) $letter->urutan, 3, '0', STR_PAD_LEFT) : '-',
                    $letter->category?->kode ?? '-',
                    $letter->nomor ?? 'Belum bernomor',
                    $letter->tanggal?->format('Y-m-d') ?? '-',
                    $letter->perihal,
                    $letter->nama_kegiatan,
                    $letter->lingkup === 'kepanitiaan' ? 'Panitia' : 'Himpunan',
                    $letter->status,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function buildFilteredQuery(array $filters): Builder
    {
        return Letter::query()
            ->when($filters['tahun'] !== '' && $filters['tahun'] !== 'all', function (Builder $q) use ($filters) {
                $q->whereYear('tanggal', (int) $filters['tahun']);
            })
            ->when($filters['kode'] !== '', function (Builder $q) use ($filters) {
                $q->whereHas('category', fn (Builder $cat) => $cat->where('kode', $filters['kode']));
            })
            ->when($filters['dari_tanggal'] !== '', function (Builder $q) use ($filters) {
                $q->whereDate('tanggal', '>=', $filters['dari_tanggal']);
            })
            ->when($filters['sampai_tanggal'] !== '', function (Builder $q) use ($filters) {
                $q->whereDate('tanggal', '<=', $filters['sampai_tanggal']);
            })
            ->when($filters['status'] !== '', function (Builder $q) use ($filters) {
                $q->where('status', $filters['status']);
            });
    }
}
