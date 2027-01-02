<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\IncomingLetter;
use App\Models\Letter;
use App\Models\LetterFile;
use App\Models\LetterRequest;
use App\Models\NumberSequence;
use App\Models\Period;
use App\Models\StatusHistory;
use App\Models\Template;
use App\Models\Unit;
use App\Models\User;
use App\Services\PrivateFileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class LetterController extends Controller
{
    public function __construct(private readonly PrivateFileService $files) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Persuratan/Index', [
            ...$this->buildPersuratanProps($request),
            'activeFolderKode' => null,
        ]);
    }

    public function folder(Request $request, string $kode): Response
    {
        $upper = strtoupper($kode);
        if (! in_array($upper, ['A', 'B', 'C', 'D', 'E', 'ALL'], true)) {
            abort(404);
        }

        return Inertia::render('Persuratan/Index', [
            ...$this->buildPersuratanProps($request, $upper === 'ALL' ? null : $upper),
            'activeFolderKode' => $upper,
        ]);
    }

    private function buildPersuratanProps(Request $request, ?string $folderKode = null): array
    {
        $user = $request->user();
        $activePeriod = Period::where('status', 'aktif')->first();
        $sekretarisUmum = $activePeriod ? $this->sekretarisUmumFor($activePeriod->id) : null;
        $assignment = $user?->activeAssignment($activePeriod);
        $isAdminOrKetua = $user && ($user->isActiveAdmin($activePeriod) || $user->activeRole($activePeriod) === 'ketua');

        $letters = Letter::query()
            ->with([
                'category',
                'period',
                'creator.assignments.unit',
                'request.unit',
                'sequence',
                'files',
                'statusHistories.user',
            ])
            ->when($folderKode, function ($q) use ($folderKode) {
                $q->whereHas('category', fn ($cat) => $cat->where('kode', $folderKode));
            })
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get()
            ->filter(fn (Letter $letter) => $user ? $user->canViewLetter($letter, $activePeriod) : false)
            ->map(fn (Letter $letter) => $this->formatLetter($letter, $sekretarisUmum?->name))
            ->values();

        $letterRequests = LetterRequest::query()
            ->with(['requester', 'unit', 'category', 'period'])
            ->withExists('letters')
            ->when(! $isAdminOrKetua && $user, function ($q) use ($user, $assignment) {
                $q->where(function ($sub) use ($user, $assignment) {
                    $sub->where('requester_id', $user->id);
                    if ($assignment?->unit_id) {
                        $sub->orWhere('unit_id', $assignment->unit_id);
                    }
                });
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (LetterRequest $requestModel) => [
                'id' => $requestModel->id,
                'perihal' => $requestModel->perihal,
                'tujuan' => $requestModel->tujuan,
                'waktu_tempat' => $requestModel->waktu_tempat,
                'tenggat' => $requestModel->tenggat?->toDateString(),
                'status' => $requestModel->status,
                'kode' => $requestModel->category?->kode,
                'kategori_nama' => $requestModel->category?->nama,
                'unit' => $requestModel->unit?->nama,
                'periode' => $requestModel->period?->nama,
                'pengaju' => $requestModel->requester?->name,
                'catatan_pengembalian' => $requestModel->catatan_pengembalian,
                'created_at' => $requestModel->created_at?->toISOString(),
                'has_letter' => (bool) $requestModel->letters_exists,
            ])
            ->values();

        $incomingLetters = ($user && $user->canViewIncomingLetters($activePeriod))
            ? IncomingLetter::query()
                ->with(['period', 'recorder'])
                ->orderByDesc('tanggal_terima')
                ->get()
                ->map(fn (IncomingLetter $incoming) => [
                    'id' => $incoming->id,
                    'nomor_asal' => $incoming->nomor_asal,
                    'pengirim' => $incoming->pengirim,
                    'perihal' => $incoming->perihal,
                    'tanggal_terima' => $incoming->tanggal_terima?->toDateString(),
                    'periode' => $incoming->period?->nama,
                    'pencatat' => $incoming->recorder?->name,
                    'has_file' => $this->files->exists($incoming->path),
                    'preview_url' => route('arsip.preview', ['incoming-letter', $incoming->id]),
                    'download_url' => route('arsip.download', ['incoming-letter', $incoming->id]),
                ])
                ->values()
            : collect();

        $templates = Template::query()
            ->with('category')
            ->orderBy('category_id')
            ->orderByDesc('versi')
            ->get()
            ->map(fn (Template $template) => [
                'id' => $template->id,
                'nama' => $template->nama,
                'versi' => $template->versi,
                'aktif' => (bool) $template->aktif,
                'kode' => $template->category?->kode,
                'kategori_nama' => $template->category?->nama,
                'berkas' => basename($template->path),
                'has_file' => $this->files->exists($template->path),
                'download_url' => route('persuratan.templates.download', $template->id),
            ])
            ->values();

        $numberSequences = NumberSequence::query()
            ->orderByDesc('tahun')
            ->orderBy('kode_jenis')
            ->get()
            ->map(fn (NumberSequence $sequence) => [
                'id' => $sequence->id,
                'tahun' => $sequence->tahun,
                'kode_jenis' => $sequence->kode_jenis,
                'urutan_terakhir' => $sequence->urutan_terakhir,
                'format' => $sequence->format,
            ])
            ->values();

        $auditLogs = AuditLog::query()
            ->with('user')
            ->orderByDesc('waktu')
            ->limit(15)
            ->get()
            ->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'aksi' => $log->aksi,
                'objek' => $log->objek,
                'user_name' => $log->user?->name ?? 'Sistem',
                'waktu' => $log->waktu?->toISOString(),
            ])
            ->values();

        $selectedId = (int) $request->query('letter', 0);
        if (! $selectedId || ! $letters->contains('id', $selectedId)) {
            $selectedId = $letters->first()['id'] ?? null;
        }

        return [
            'letters' => $letters,
            'letterRequests' => $letterRequests,
            'incomingLetters' => $incomingLetters,
            'templates' => $templates,
            'numberSequences' => $numberSequences,
            'categories' => Category::orderBy('kode')->get(['id', 'kode', 'nama']),
            'units' => Unit::orderBy('nama')->get(['id', 'nama', 'jenis']),
            'periods' => Period::orderByDesc('mulai')->get(['id', 'nama', 'status', 'mulai', 'selesai']),
            'auditLogs' => $auditLogs,
            'canManage' => (bool) $request->user()?->isActiveAdmin(),
            'selectedLetterId' => $selectedId,
        ];
    }

    /**
     * Setujui & terbitkan nomor otomatis dengan lockForUpdate pada number_sequences.
     */
    public function issueNumber(Letter $letter): RedirectResponse
    {
        $issuedNumber = null;

        DB::transaction(function () use ($letter, &$issuedNumber) {
            /** @var Letter $locked */
            $locked = Letter::query()->whereKey($letter->id)->lockForUpdate()->firstOrFail();

            if ($locked->nomor !== null) {
                throw ValidationException::withMessages(['letter' => 'Surat ini sudah memiliki nomor terbit.']);
            }

            if (in_array($locked->status, ['Dibatalkan', 'Diarsipkan'], true)) {
                throw ValidationException::withMessages(['letter' => 'Surat berstatus '.$locked->status.' tidak dapat diberi nomor.']);
            }

            $category = Category::whereKey($locked->category_id)->firstOrFail();
            $period = Period::whereKey($locked->period_id)->first();
            $tanggal = $locked->tanggal ?? now();
            $year = (int) $tanggal->year;
            $month = (int) $tanggal->month;

            /** @var NumberSequence $sequence */
            $sequence = NumberSequence::query()
                ->where('tahun', $year)
                ->where('kode_jenis', $category->kode)
                ->lockForUpdate()
                ->first();

            if (! $sequence) {
                $format = NumberSequence::where('kode_jenis', $category->kode)
                    ->orderByDesc('tahun')
                    ->value('format') ?? '{urutan}/{kode_jenis}/HIMATEKVA/{bulan}/{tahun}';

                $sequence = NumberSequence::create([
                    'tahun' => $year,
                    'kode_jenis' => $category->kode,
                    'urutan_terakhir' => 0,
                    'format' => $format,
                ]);

                $sequence = NumberSequence::query()
                    ->whereKey($sequence->id)
                    ->lockForUpdate()
                    ->firstOrFail();
            }

            $sequence->urutan_terakhir = (int) $sequence->urutan_terakhir + 1;
            $sequence->save();

            $urutan = (int) $sequence->urutan_terakhir;
            $nomor = $this->formatNumber($sequence->format, $urutan, $category->kode, $month, $year);
            $dari = $locked->status;

            $locked->forceFill([
                'sequence_id' => $sequence->id,
                'urutan' => $urutan,
                'nomor' => $nomor,
                'status' => 'Bernomor',
            ])->save();

            StatusHistory::create([
                'letter_id' => $locked->id,
                'user_id' => auth()->id(),
                'dari' => $dari,
                'ke' => 'Bernomor',
                'catatan' => 'Nomor otomatis diterbitkan: '.$nomor,
                'waktu' => now(),
            ]);

            $this->files->log('Setujui & Terbitkan Nomor', 'letters', $locked->id, [
                'nomor' => $nomor,
                'kode' => $category->kode,
                'urutan' => $urutan,
                'tahun' => $year,
                'dari' => $dari,
                'ke' => 'Bernomor',
                'periode' => $period?->nama,
            ]);

            $issuedNumber = $nomor;
        });

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function uploadFinal(Letter $letter, Request $request): RedirectResponse
    {
        abort_unless(
            $request->user()?->canUploadFinalLetter($letter),
            403,
            'Anda tidak memiliki hak akses untuk mengunggah berkas final surat ini.'
        );

        $validated = $request->validate([
            'berkas' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:15360'],
            'catatan' => ['nullable', 'string', 'max:500'],
            'konfirmasi' => ['accepted'],
        ], [
            'berkas.required' => 'Berkas PDF final wajib diunggah.',
            'berkas.mimes' => 'Berkas final harus berformat PDF, DOC, atau DOCX.',
            'berkas.max' => 'Ukuran berkas final maksimal 15 MB.',
            'konfirmasi.accepted' => 'Centang konfirmasi tanda tangan & stempel resmi terlebih dahulu.',
        ]);

        if (in_array($letter->status, ['Dibatalkan', 'Diarsipkan'], true)) {
            throw ValidationException::withMessages(['berkas' => 'Berkas final tidak dapat diunggah pada surat '.$letter->status.'.']);
        }

        $periodSeg = $this->files->periodSegment($letter->period?->nama);
        $kode = $letter->category?->kode ?? 'X';
        $stored = $this->files->store($validated['berkas'], "{$periodSeg}/{$kode}");
        $versi = ((int) $letter->files()->max('versi')) + 1;

        $file = LetterFile::create([
            'letter_id' => $letter->id,
            'jenis' => 'final',
            'versi' => $versi,
            'path' => $stored['path'],
            'hash' => $stored['hash'],
            'ukuran' => $stored['ukuran'],
            'nama_asli' => $stored['nama_asli'],
        ]);

        $dari = $letter->status;
        $letter->update(['status' => 'Diarsipkan']);

        $catatan = ($validated['catatan'] ?? null) ?: "Unggah berkas final versi {$versi} & diarsipkan";
        StatusHistory::create([
            'letter_id' => $letter->id,
            'user_id' => auth()->id(),
            'dari' => $dari,
            'ke' => 'Diarsipkan',
            'catatan' => $catatan,
            'waktu' => now(),
        ]);

        $this->files->log('Unggah Berkas Final', 'letter_files', $file->id, [
            'letter_id' => $letter->id,
            'nomor' => $letter->nomor,
            'versi' => $versi,
            'hash' => $stored['hash'],
        ]);

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function requestRevision(Letter $letter, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'alasan' => ['required', 'string', 'max:500'],
        ], [
            'alasan.required' => 'Catatan alasan revisi wajib diisi.',
        ]);

        if (in_array($letter->status, ['Dibatalkan', 'Diarsipkan'], true)) {
            throw ValidationException::withMessages(['alasan' => 'Surat dengan status '.$letter->status.' tidak dapat diminta revisi.']);
        }

        $dari = $letter->status;
        $letter->update(['status' => 'Perlu Revisi']);

        StatusHistory::create([
            'letter_id' => $letter->id,
            'user_id' => auth()->id(),
            'dari' => $dari,
            'ke' => 'Perlu Revisi',
            'catatan' => $validated['alasan'],
            'waktu' => now(),
        ]);

        $this->files->log('Minta Revisi Surat', 'letters', $letter->id, [
            'nomor' => $letter->nomor,
            'dari' => $dari,
            'ke' => 'Perlu Revisi',
            'alasan' => $validated['alasan'],
        ]);

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function cancel(Letter $letter, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'alasan' => ['required', 'string', 'max:500'],
        ], [
            'alasan.required' => 'Catatan alasan pembatalan wajib diisi.',
        ]);

        if ($letter->status === 'Dibatalkan') {
            throw ValidationException::withMessages(['letter' => 'Surat sudah dibatalkan.']);
        }

        if ($letter->status === 'Diarsipkan') {
            throw ValidationException::withMessages(['letter' => 'Surat yang telah diarsipkan tidak dapat dibatalkan.']);
        }

        $dari = $letter->status;
        $letter->update(['status' => 'Dibatalkan']);

        StatusHistory::create([
            'letter_id' => $letter->id,
            'user_id' => auth()->id(),
            'dari' => $dari,
            'ke' => 'Dibatalkan',
            'catatan' => $validated['alasan'] ?: 'Surat dibatalkan oleh Sekretaris Umum',
            'waktu' => now(),
        ]);

        $this->files->log('Batalkan Surat', 'letters', $letter->id, [
            'nomor' => $letter->nomor,
            'dari' => $dari,
            'ke' => 'Dibatalkan',
        ]);

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function downloadNumbered(Letter $letter): SymfonyResponse
    {
        abort_unless(
            auth()->user()?->canViewLetter($letter) &&
            $this->files->canAccessClassification($letter->klasifikasi, $letter->creator_id, $letter->request?->unit_id),
            403,
            'Anda tidak memiliki hak akses untuk surat dengan klasifikasi ini.'
        );

        $file = $letter->files()
            ->orderByRaw("jenis = 'final' DESC")
            ->orderByDesc('versi')
            ->first();

        abort_if(! $file, 404, 'Belum ada berkas final yang dapat diunduh untuk surat ini.');

        $this->files->log('Unduh PDF Bernomor', 'letters', $letter->id, [
            'nomor' => $letter->nomor,
            'letter_file_id' => $file->id,
            'versi' => $file->versi,
            'hash' => $file->hash,
        ]);

        return $this->files->serve(
            $file->path,
            ($letter->nomor ? $letter->nomor.' - ' : '').$this->files->displayName($file->path, $file->nama_asli),
            'attachment'
        );
    }

    public function downloadFile(Letter $letter, LetterFile $file): SymfonyResponse
    {
        abort_unless($file->letter_id === $letter->id, 404);
        abort_unless(
            auth()->user()?->canViewLetter($letter) &&
            $this->files->canAccessClassification($letter->klasifikasi, $letter->creator_id, $letter->request?->unit_id),
            403,
            'Anda tidak memiliki hak akses untuk berkas dengan klasifikasi ini.'
        );

        $this->files->log('Unduh Berkas Privat', 'letter_files', $file->id, [
            'letter_id' => $letter->id,
            'nomor' => $letter->nomor,
            'versi' => $file->versi,
            'hash' => $file->hash,
        ]);

        return $this->files->serve($file->path, $this->files->displayName($file->path, $file->nama_asli), 'attachment');
    }

    public function previewFile(Letter $letter, LetterFile $file): SymfonyResponse
    {
        abort_unless($file->letter_id === $letter->id, 404);
        abort_unless(
            auth()->user()?->canViewLetter($letter) &&
            $this->files->canAccessClassification($letter->klasifikasi, $letter->creator_id, $letter->request?->unit_id),
            403,
            'Anda tidak memiliki hak akses untuk berkas dengan klasifikasi ini.'
        );

        $this->files->log('Pratinjau Berkas Privat', 'letter_files', $file->id, [
            'letter_id' => $letter->id,
            'nomor' => $letter->nomor,
            'versi' => $file->versi,
            'hash' => $file->hash,
        ]);

        return $this->files->serve($file->path, $this->files->displayName($file->path, $file->nama_asli), 'inline');
    }

    public function downloadTemplate(Template $template): SymfonyResponse
    {
        $this->files->log('Unduh Templat DOCX', 'templates', $template->id, [
            'nama' => $template->nama,
            'versi' => $template->versi,
            'berkas' => basename($template->path),
        ]);

        return $this->files->serve($template->path, $this->files->displayName($template->path, basename($template->path)), 'attachment');
    }

    private function formatLetter(Letter $letter, ?string $sekretarisUmumName): array
    {
        $files = $letter->files->sortByDesc('versi')->values();
        $histories = $letter->statusHistories->sortByDesc('waktu')->values();
        $hasFinalFile = $files->contains('jenis', 'final');
        $unitFromCreator = $letter->creator?->assignments
            ->firstWhere('period_id', $letter->period_id)?->unit?->nama;

        $hoursWaiting = (int) $letter->updated_at->diffInHours(now());
        $isOverdue = in_array($letter->status, ['Diajukan', 'Bernomor', 'Perlu Revisi'], true) && $hoursWaiting > 48;

        $holder = match ($letter->status) {
            'Dibatalkan' => '—',
            'Diarsipkan' => 'Arsip Digital',
            'Draf' => $letter->creator?->name ?? '—',
            default => $sekretarisUmumName ?? $histories->first()?->user?->name ?? $letter->creator?->name ?? '—',
        };

        $currentStep = match ($letter->status) {
            'Dibatalkan' => -1,
            'Diarsipkan' => 6,
            'Bernomor' => $hasFinalFile ? 5 : 2,
            'Diajukan', 'Perlu Revisi' => 1,
            default => 0,
        };

        return [
            'id' => $letter->id,
            'perihal' => $letter->perihal,
            'nama_kegiatan' => $letter->nama_kegiatan,
            'penerima' => $letter->penerima,
            'lampiran' => $letter->lampiran,
            'tembusan' => $letter->tembusan,
            'nomor' => $letter->nomor,
            'urutan' => $letter->urutan,
            'kode' => $letter->category?->kode,
            'kategori_nama' => $letter->category?->nama,
            'lingkup' => $letter->lingkup === 'kepanitiaan' ? 'Panitia' : 'Himpunan',
            'klasifikasi' => $letter->klasifikasi,
            'status' => $letter->status,
            'tanggal' => $letter->tanggal?->toDateString(),
            'periode' => $letter->period?->nama,
            'unit_pengaju' => $letter->request?->unit?->nama ?? $unitFromCreator ?? '—',
            'pemegang_saat_ini' => $holder,
            'current_step' => $currentStep,
            'is_overdue' => $isOverdue,
            'waiting_label' => $this->waitingLabel($hoursWaiting),
            'download_numbered_url' => route('persuratan.letters.download-numbered', $letter->id),
            'can_issue_number' => $letter->nomor === null && ! in_array($letter->status, ['Dibatalkan', 'Diarsipkan'], true),
            'files' => $files->map(fn (LetterFile $file) => [
                'id' => $file->id,
                'jenis' => $file->jenis,
                'versi' => $file->versi,
                'nama_asli' => $file->nama_asli ?: basename($file->path),
                'ukuran' => $file->ukuran,
                'hash' => $file->hash,
                'has_file' => $this->files->exists($file->path),
                'created_at' => $file->created_at?->toISOString(),
                'download_url' => route('persuratan.letters.files.download', [$letter->id, $file->id]),
                'preview_url' => route('persuratan.letters.files.preview', [$letter->id, $file->id]),
            ])->values()->all(),
            'status_history' => $histories->map(fn (StatusHistory $history) => [
                'id' => $history->id,
                'dari' => $history->dari,
                'ke' => $history->ke,
                'catatan' => $history->catatan,
                'user_name' => $history->user?->name ?? 'Sistem',
                'waktu' => $history->waktu?->toISOString(),
            ])->values()->all(),
        ];
    }

    private function waitingLabel(int $hours): string
    {
        if ($hours >= 24) {
            return intdiv($hours, 24).' hari';
        }

        if ($hours >= 1) {
            return $hours.' jam';
        }

        return 'Baru saja';
    }

    private function sekretarisUmumFor(int $periodId): ?User
    {
        return User::query()
            ->whereHas('assignments', fn ($query) => $query
                ->where('period_id', $periodId)
                ->where('peran', 'sekretaris_umum'))
            ->first();
    }

    private function formatNumber(string $format, int $urutan, string $kode, int $month, int $year): string
    {
        return str_replace(
            ['{urutan}', '{kode_jenis}', '{bulan}', '{tahun}'],
            [
                str_pad((string) $urutan, 3, '0', STR_PAD_LEFT),
                $kode,
                str_pad((string) $month, 2, '0', STR_PAD_LEFT),
                (string) $year,
            ],
            $format
        );
    }
}
