<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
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
use App\Services\CalendarIcsService;
use App\Services\PrivateFileService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpWord\Settings;
use PhpOffice\PhpWord\TemplateProcessor;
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
                    'event_date' => $incoming->event_date?->toDateString(),
                    'event_time' => $incoming->event_time,
                    'event_location' => $incoming->event_location,
                    'calendar_ics_url' => $incoming->event_date ? route('persuratan.incoming.calendar', $incoming->id) : null,
                    'periode' => $incoming->period?->nama,
                    'pencatat' => $incoming->recorder?->name,
                    'berkas' => basename($incoming->path),
                    'has_file' => ! empty($incoming->path),
                    'preview_url' => route('arsip.preview', ['incoming-letter', $incoming->id]),
                    'download_url' => route('arsip.download', ['incoming-letter', $incoming->id]),
                    'delete_url' => route('persuratan.incoming.destroy', $incoming->id),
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
                'has_file' => ! empty($template->path),
                'download_url' => route('persuratan.templates.download', $template->id),
            ])
            ->values();

        $activeYear = (int) now()->year;
        $seqMap = NumberSequence::query()
            ->where('tahun', $activeYear)
            ->get()
            ->keyBy('kode_jenis');

        $shortNames = [
            'A' => 'Internal',
            'B' => 'Eksternal',
            'C' => 'Tugas/Mandat',
            'D' => 'Sertifikat',
            'E' => 'Keputusan',
        ];

        $numberSequences = collect(['A', 'B', 'C', 'D', 'E'])
            ->map(function (string $kode) use ($seqMap, $activeYear, $shortNames) {
                $seq = $seqMap->get($kode);

                return [
                    'id' => $seq?->id ?? $kode,
                    'tahun' => $activeYear,
                    'kode_jenis' => $kode,
                    'short_name' => $shortNames[$kode] ?? $kode,
                    'urutan_terakhir' => (int) ($seq?->urutan_terakhir ?? 0),
                    'format' => $seq?->format ?? '',
                ];
            })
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
            'activeYear' => $activeYear,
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

        if ($issuedNumber) {
            ActivityLog::record('update', 'Persuratan', "Menerbitkan nomor surat {$issuedNumber} ({$letter->perihal})");
        }

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function createInvitation(Request $request): Response
    {
        $activePeriod = Period::where('status', 'aktif')->first();
        abort_unless(
            $request->user()?->canGenerateLetters($activePeriod),
            403,
            'Akses ditolak. Fitur generator surat hanya tersedia untuk Sekretaris Umum, Admin, atau Sekretaris Panitia aktif.'
        );

        $year = (int) now()->year;
        $sequences = NumberSequence::where('tahun', $year)->get()->keyBy('kode_jenis');

        $nextNumbers = [];
        foreach (['A', 'B', 'C', 'D', 'E'] as $kode) {
            $next = ((int) ($sequences->get($kode)?->urutan_terakhir ?? 0)) + 1;
            $nextNumbers[$kode] = str_pad((string) $next, 3, '0', STR_PAD_LEFT);
        }

        $ketuaUmum = $activePeriod
            ? User::query()
                ->whereHas('assignments', fn ($q) => $q
                    ->where('period_id', $activePeriod->id)
                    ->where('peran', 'ketua'))
                ->first()
            : null;
        $sekum = $activePeriod ? $this->sekretarisUmumFor($activePeriod->id) : null;

        $defaultKode = strtoupper((string) $request->query('kode', 'A'));
        if (! in_array($defaultKode, ['A', 'B', 'C', 'D', 'E'], true)) {
            $defaultKode = 'A';
        }

        return Inertia::render('Persuratan/BuatSurat', [
            'defaultKode' => $defaultKode,
            'activePeriodName' => $activePeriod?->nama ?? '2026/2027',
            'driveFolderPath' => $this->files->periodSegment($activePeriod?->nama).'/Surat_Keluar',
            'nextNumbers' => $nextNumbers,
            'defaultSigners' => [
                'ketua_umum' => $ketuaUmum?->name ?? '',
                'sekretaris_umum' => $sekum?->name ?? '',
            ],
        ]);
    }

    public function storeInvitation(Request $request): RedirectResponse
    {
        $activePeriod = Period::where('status', 'aktif')->firstOrFail();
        abort_unless(
            $request->user()?->canGenerateLetters($activePeriod),
            403,
            'Akses ditolak. Fitur generator surat hanya tersedia untuk Sekretaris Umum, Admin, atau Sekretaris Panitia aktif.'
        );

        $isPanitiaOnly = ! $request->user()->isActiveAdmin($activePeriod)
            && $request->user()->activeRole($activePeriod) === 'sekretaris_panitia';

        $validated = $request->validate([
            'jenis_surat' => ['required', 'in:undangan,permohonan,delegasi,keterangan,notulensi,keputusan,mandat,peminjaman,tugas,terima_kasih'],
            'kode_klasifikasi' => ['nullable', 'in:A,B,C,D,E'],
            'singkatan_kegiatan' => ['nullable', 'string', 'max:50'],
            'tanggal' => ['required', 'date'],
            'event_date' => ['nullable', 'date'],
            'event_time' => ['nullable', 'string', 'max:20'],
            'event_location' => ['nullable', 'string', 'max:255'],
            'lampiran' => ['nullable', 'string', 'max:100'],
            // Undangan (A)
            'nama_diundang' => ['required_if:jenis_surat,undangan', 'nullable', 'string', 'max:255'],
            'nama_kegiatan' => ['required_if:jenis_surat,undangan,delegasi,mandat,peminjaman,tugas,terima_kasih', 'nullable', 'string', 'max:255'],
            'hari_tanggal' => ['required_if:jenis_surat,undangan,permohonan,delegasi,notulensi,mandat,peminjaman,tugas,terima_kasih', 'nullable', 'string', 'max:255'],
            'pukul' => ['required_if:jenis_surat,undangan,notulensi,mandat,peminjaman,tugas', 'nullable', 'string', 'max:100'],
            'tempat' => ['required_if:jenis_surat,undangan,permohonan,delegasi,notulensi,mandat,peminjaman,tugas,terima_kasih', 'nullable', 'string', 'max:255'],
            'nama_ketua_panitia' => ['nullable', 'string', 'max:150'],
            'nim_ketua_panitia' => ['nullable', 'string', 'max:50'],
            'nama_sekretaris_panitia' => ['nullable', 'string', 'max:150'],
            'nim_sekretaris_panitia' => ['nullable', 'string', 'max:50'],
            // Permohonan (B)
            'jenis_permohonan' => ['required_if:jenis_surat,permohonan', 'nullable', 'string', 'max:255'],
            'tujuan_instansi' => ['required_if:jenis_surat,permohonan', 'nullable', 'string', 'max:255'],
            'rincian_acara' => ['required_if:jenis_surat,permohonan', 'nullable', 'string', 'max:1000'],
            // Peminjaman
            'jenis_peminjaman' => ['required_if:jenis_surat,peminjaman', 'nullable', 'string', 'max:255'],
            'barang_pinjaman' => ['nullable', 'array'],
            'barang_pinjaman.*.nama_barang' => ['nullable', 'string', 'max:150'],
            'barang_pinjaman.*.jumlah' => ['nullable', 'string', 'max:50'],
            'barang_pinjaman.*.keterangan' => ['nullable', 'string', 'max:255'],
            // Ucapan Terima Kasih
            'nama_penerima' => ['required_if:jenis_surat,terima_kasih', 'nullable', 'string', 'max:255'],
            'bentuk_dukungan' => ['required_if:jenis_surat,terima_kasih', 'nullable', 'string', 'max:500'],
            // Delegasi (C)
            'tujuan' => ['required_if:jenis_surat,delegasi,peminjaman', 'nullable', 'string', 'max:255'],
            'dasar_delegasi' => ['required_if:jenis_surat,delegasi', 'nullable', 'string', 'max:500'],
            'penyelenggara' => ['required_if:jenis_surat,delegasi,mandat,peminjaman,tugas,terima_kasih', 'nullable', 'string', 'max:255'],
            'delegasi' => ['nullable', 'array'],
            'delegasi.*.nama' => ['nullable', 'string', 'max:150'],
            'delegasi.*.nim' => ['nullable', 'string', 'max:50'],
            'delegasi.*.angkatan' => ['nullable', 'string', 'max:20'],
            // Mandat
            'penerima_mandat' => ['nullable', 'array'],
            'penerima_mandat.*.nama_penerima' => ['nullable', 'string', 'max:150'],
            'penerima_mandat.*.jabatan_mandat' => ['nullable', 'string', 'max:150'],
            // Tugas
            'petugas' => ['nullable', 'array'],
            'petugas.*.nama_petugas' => ['nullable', 'string', 'max:150'],
            'petugas.*.nim_petugas' => ['nullable', 'string', 'max:50'],
            'petugas.*.jabatan_petugas' => ['nullable', 'string', 'max:150'],
            // Keterangan (D)
            'nama_lengkap' => ['required_if:jenis_surat,keterangan', 'nullable', 'string', 'max:150'],
            'nim' => ['required_if:jenis_surat,keterangan', 'nullable', 'string', 'max:50'],
            'jabatan' => ['required_if:jenis_surat,keterangan', 'nullable', 'string', 'max:150'],
            'periode' => ['nullable', 'string', 'max:50'],
            'keperluan' => ['required_if:jenis_surat,keterangan', 'nullable', 'string', 'max:500'],
            // Keputusan (SK)
            'tentang' => ['required_if:jenis_surat,keputusan', 'nullable', 'string', 'max:255'],
            'menimbang' => ['required_if:jenis_surat,keputusan', 'nullable', 'string', 'max:2000'],
            'mengingat' => ['required_if:jenis_surat,keputusan', 'nullable', 'string', 'max:2000'],
            'memperhatikan' => ['nullable', 'string', 'max:1500'],
            'keputusan_pertama' => ['required_if:jenis_surat,keputusan', 'nullable', 'string', 'max:1500'],
            'keputusan_kedua' => ['nullable', 'string', 'max:1500'],
            'keputusan_ketiga' => ['nullable', 'string', 'max:1500'],
            'judul_lampiran' => ['nullable', 'string', 'max:255'],
            'anggota' => ['nullable', 'array'],
            'anggota.*.nama_anggota' => ['nullable', 'string', 'max:150'],
            'anggota.*.nim_anggota' => ['nullable', 'string', 'max:50'],
            'anggota.*.jabatan_anggota' => ['nullable', 'string', 'max:150'],
            // Notulensi (E)
            'judul_rapat' => ['required_if:jenis_surat,notulensi', 'nullable', 'string', 'max:255'],
            'pimpinan_rapat' => ['required_if:jenis_surat,notulensi', 'nullable', 'string', 'max:150'],
            'nim_pimpinan' => ['nullable', 'string', 'max:50'],
            'jumlah_hadir' => ['required_if:jenis_surat,notulensi', 'nullable', 'string', 'max:50'],
            'pembahasan' => ['required_if:jenis_surat,notulensi', 'nullable', 'string', 'max:3000'],
            'keputusan' => ['required_if:jenis_surat,notulensi', 'nullable', 'string', 'max:3000'],
            'nama_notulis' => ['required_if:jenis_surat,notulensi', 'nullable', 'string', 'max:150'],
            'nim_notulis' => ['nullable', 'string', 'max:50'],
            // Pengurus Umum
            'nama_ketua' => ['nullable', 'string', 'max:150'],
            'nim_ketua' => ['nullable', 'string', 'max:50'],
            'nama_sekretaris' => ['nullable', 'string', 'max:150'],
            'nim_sekretaris' => ['nullable', 'string', 'max:50'],
        ]);

        $templateConfig = [
            'undangan' => ['kode' => 'A', 'file' => 'surat-undangan.docx', 'prefix' => 'Undangan', 'default_keg' => 'UNDANGAN'],
            'permohonan' => ['kode' => 'B', 'file' => 'surat-permohonan.docx', 'prefix' => 'Permohonan', 'default_keg' => 'PERMOHONAN'],
            'peminjaman' => ['kode' => 'B', 'file' => 'surat-peminjaman.docx', 'prefix' => 'Peminjaman', 'default_keg' => 'PINJAM'],
            'terima_kasih' => ['kode' => 'B', 'file' => 'surat-ucapan-terima-kasih.docx', 'prefix' => 'TerimaKasih', 'default_keg' => 'TRM'],
            'delegasi' => ['kode' => 'C', 'file' => 'surat-delegasi.docx', 'prefix' => 'Delegasi', 'default_keg' => 'DELEGASI'],
            'mandat' => ['kode' => 'C', 'file' => 'surat-mandat.docx', 'prefix' => 'Mandat', 'default_keg' => 'MANDAT'],
            'tugas' => ['kode' => 'C', 'file' => 'surat-tugas.docx', 'prefix' => 'Tugas', 'default_keg' => 'TUGAS'],
            'keterangan' => ['kode' => 'D', 'file' => 'surat-keterangan.docx', 'prefix' => 'Keterangan', 'default_keg' => 'KET'],
            'keputusan' => ['kode' => 'E', 'file' => 'surat-keputusan.docx', 'prefix' => 'SK', 'default_keg' => 'SK'],
            'notulensi' => ['kode' => 'E', 'file' => 'notulensi-rapat.docx', 'prefix' => 'Notulensi', 'default_keg' => 'RAPAT'],
        ][$validated['jenis_surat']];

        $kodeKlasifikasi = $validated['kode_klasifikasi'] ?? $templateConfig['kode'];
        $category = Category::where('kode', $kodeKlasifikasi)->firstOrFail();
        $tanggal = Carbon::parse($validated['tanggal']);
        $year = (int) $tanggal->year;
        $month = (int) $tanggal->month;
        $romawi = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][$month - 1] ?? 'I';
        $kegRaw = $validated['singkatan_kegiatan'] ?: $templateConfig['default_keg'];
        $keg = strtoupper(preg_replace('/[^A-Za-z0-9\-]+/', '', str_replace(' ', '-', $kegRaw))) ?: $templateConfig['default_keg'];

        $ketuaUmumUser = User::query()
            ->whereHas('assignments', fn ($q) => $q
                ->where('period_id', $activePeriod->id)
                ->where('peran', 'ketua'))
            ->first();
        $sekumUser = $this->sekretarisUmumFor($activePeriod->id);

        $namaKetua = $validated['nama_ketua'] ?: ($ketuaUmumUser?->name ?? 'Ketua Umum HIMATEKVA');
        $nimKetua = $validated['nim_ketua'] ?: '-';
        $namaSekretaris = $validated['nama_sekretaris'] ?: ($sekumUser?->name ?? 'Sekretaris Umum HIMATEKVA');
        $nimSekretaris = $validated['nim_sekretaris'] ?: '-';

        $createdLetter = null;
        $createdFile = null;

        DB::transaction(function () use (
            $request,
            $activePeriod,
            $category,
            $templateConfig,
            $validated,
            $tanggal,
            $year,
            $romawi,
            $keg,
            $namaKetua,
            $nimKetua,
            $namaSekretaris,
            $nimSekretaris,
            &$createdLetter,
            &$createdFile
        ): void {
            /** @var NumberSequence $sequence */
            $sequence = NumberSequence::query()
                ->where('tahun', $year)
                ->where('kode_jenis', $category->kode)
                ->lockForUpdate()
                ->first();

            if (! $sequence) {
                $sequence = NumberSequence::create([
                    'tahun' => $year,
                    'kode_jenis' => $category->kode,
                    'urutan_terakhir' => 0,
                    'format' => '{kode_urut}/{KEGIATAN}/HIMATEKVA/FKIP-UNSULBAR/{BULAN_ROMAWI}/{TAHUN}',
                ]);
                $sequence = NumberSequence::query()
                    ->whereKey($sequence->id)
                    ->lockForUpdate()
                    ->firstOrFail();
            }

            $sequence->urutan_terakhir = (int) $sequence->urutan_terakhir + 1;
            $sequence->save();

            $urutan = (int) $sequence->urutan_terakhir;
            $urut = str_pad((string) $urutan, 3, '0', STR_PAD_LEFT);
            $nomor = "{$category->kode}.{$urut}/{$keg}/HIMATEKVA/FKIP-UNSULBAR/{$romawi}/{$year}";
            $tanggalSuratFormatted = $tanggal->locale('id')->translatedFormat('d F Y');

            $templateDir = storage_path('app/templates');
            $templatePath = $templateDir.'/'.$templateConfig['file'];
            if (! is_file($templatePath) && is_dir($templateDir)) {
                $targetLower = strtolower($templateConfig['file']);
                foreach (scandir($templateDir) ?: [] as $entry) {
                    if (strtolower($entry) === $targetLower && is_file($templateDir.'/'.$entry)) {
                        $templatePath = $templateDir.'/'.$entry;
                        break;
                    }
                }
            }
            abort_unless(is_file($templatePath), 500, 'Templat '.$templateConfig['file'].' belum tersedia di storage/app/templates.');

            $tempDir = storage_path('app/temp');
            if (! is_dir($tempDir)) {
                @mkdir($tempDir, 0755, true);
            }
            if (is_dir($tempDir) && is_writable($tempDir)) {
                Settings::setTempDir($tempDir);
            }

            if (! class_exists(\ZipArchive::class)) {
                Settings::setZipClass(Settings::PCLZIP);
            }

            $template = new TemplateProcessor($templatePath);
            $template->setMacroOpeningChars('{{');
            $template->setMacroClosingChars('}}');

            $delegasiRows = collect($validated['delegasi'] ?? [])
                ->filter(fn ($row) => ! empty(trim((string) ($row['nama'] ?? ''))))
                ->values()
                ->map(fn ($row, $idx) => [
                    'no' => (string) ($idx + 1),
                    'nama' => (string) ($row['nama'] ?? ''),
                    'nim' => (string) ($row['nim'] ?? ''),
                    'angkatan' => (string) ($row['angkatan'] ?? ''),
                ])
                ->all();

            if ($validated['jenis_surat'] === 'delegasi' && count($delegasiRows) > 0) {
                $vars = $template->getVariables();
                if (in_array('#delegasi', $vars, true)) {
                    $template->cloneBlock('delegasi', 0, true, false, $delegasiRows);
                } elseif (in_array('no', $vars, true)) {
                    $template->cloneRowAndSetValues('no', $delegasiRows);
                }
            }

            $cloneRowConfigs = [
                'keputusan' => [
                    'source' => $validated['anggota'] ?? [],
                    'filter' => 'nama_anggota',
                    'map' => fn ($row, $idx) => [
                        'no' => (string) ($idx + 1),
                        'nama_anggota' => (string) ($row['nama_anggota'] ?? ''),
                        'nim_anggota' => (string) ($row['nim_anggota'] ?? ''),
                        'jabatan_anggota' => (string) ($row['jabatan_anggota'] ?? ''),
                    ],
                ],
                'mandat' => [
                    'source' => $validated['penerima_mandat'] ?? [],
                    'filter' => 'nama_penerima',
                    'map' => fn ($row, $idx) => [
                        'no' => (string) ($idx + 1),
                        'nama_penerima' => (string) ($row['nama_penerima'] ?? ''),
                        'jabatan_mandat' => (string) ($row['jabatan_mandat'] ?? ''),
                    ],
                ],
                'peminjaman' => [
                    'source' => $validated['barang_pinjaman'] ?? [],
                    'filter' => 'nama_barang',
                    'map' => fn ($row, $idx) => [
                        'no' => (string) ($idx + 1),
                        'nama_barang' => (string) ($row['nama_barang'] ?? ''),
                        'jumlah' => (string) ($row['jumlah'] ?? ''),
                        'keterangan' => (string) ($row['keterangan'] ?? ''),
                    ],
                ],
                'tugas' => [
                    'source' => $validated['petugas'] ?? [],
                    'filter' => 'nama_petugas',
                    'map' => fn ($row, $idx) => [
                        'no' => (string) ($idx + 1),
                        'nama_petugas' => (string) ($row['nama_petugas'] ?? ''),
                        'nim_petugas' => (string) ($row['nim_petugas'] ?? ''),
                        'jabatan_petugas' => (string) ($row['jabatan_petugas'] ?? ''),
                    ],
                ],
            ];

            if (isset($cloneRowConfigs[$validated['jenis_surat']])) {
                $cfg = $cloneRowConfigs[$validated['jenis_surat']];
                $rows = collect($cfg['source'])
                    ->filter(fn ($row) => ! empty(trim((string) ($row[$cfg['filter']] ?? ''))))
                    ->values()
                    ->map($cfg['map'])
                    ->all();
                if (count($rows) > 0 && in_array('no', $template->getVariables(), true)) {
                    $template->cloneRowAndSetValues('no', $rows);
                }
            }

            $values = [
                'kode' => $category->kode,
                'urut' => $urut,
                'keg' => $keg,
                'bln' => $romawi,
                'thn' => (string) $year,
                'nomor_surat' => $nomor,
                'lampiran' => $validated['lampiran'] ?: '-',
                'tanggal_surat' => $tanggalSuratFormatted,
                'nama_diundang' => $validated['nama_diundang'] ?? '',
                'nama_kegiatan' => $validated['nama_kegiatan'] ?? '',
                'hari_tanggal' => $validated['hari_tanggal'] ?? '',
                'pukul' => $validated['pukul'] ?? '',
                'tempat' => $validated['tempat'] ?? '',
                'nama_ketua_panitia' => $validated['nama_ketua_panitia'] ?: $namaKetua,
                'nim_ketua_panitia' => $validated['nim_ketua_panitia'] ?: $nimKetua,
                'nama_sekretaris_panitia' => $validated['nama_sekretaris_panitia'] ?: $namaSekretaris,
                'nim_sekretaris_panitia' => $validated['nim_sekretaris_panitia'] ?: $nimSekretaris,
                'jenis_permohonan' => $validated['jenis_permohonan'] ?? '',
                'tujuan_instansi' => $validated['tujuan_instansi'] ?? '',
                'rincian_acara' => $validated['rincian_acara'] ?? '',
                'jenis_peminjaman' => $validated['jenis_peminjaman'] ?? '',
                'nama_penerima' => $validated['nama_penerima'] ?? '',
                'bentuk_dukungan' => $validated['bentuk_dukungan'] ?? '',
                'tujuan' => $validated['tujuan'] ?? '',
                'dasar_delegasi' => $validated['dasar_delegasi'] ?? '',
                'jumlah_delegasi' => (string) count($delegasiRows),
                'penyelenggara' => $validated['penyelenggara'] ?? '',
                'nama_lengkap' => $validated['nama_lengkap'] ?? '',
                'nim' => $validated['nim'] ?? '',
                'jabatan' => $validated['jabatan'] ?? '',
                'periode' => $validated['periode'] ?: $activePeriod->nama,
                'keperluan' => $validated['keperluan'] ?? '',
                'tentang' => $validated['tentang'] ?? '',
                'menimbang' => $validated['menimbang'] ?? '',
                'mengingat' => $validated['mengingat'] ?? '',
                'memperhatikan' => $validated['memperhatikan'] ?: '-',
                'keputusan_pertama' => $validated['keputusan_pertama'] ?? '',
                'keputusan_kedua' => $validated['keputusan_kedua'] ?: '-',
                'keputusan_ketiga' => $validated['keputusan_ketiga'] ?: '-',
                'judul_lampiran' => $validated['judul_lampiran'] ?: ('Lampiran SK '.$keg),
                'judul_rapat' => $validated['judul_rapat'] ?? '',
                'pimpinan_rapat' => $validated['pimpinan_rapat'] ?? '',
                'nim_pimpinan' => $validated['nim_pimpinan'] ?? '-',
                'jumlah_hadir' => $validated['jumlah_hadir'] ?? '',
                'pembahasan' => $validated['pembahasan'] ?? '',
                'keputusan' => $validated['keputusan'] ?? '',
                'nama_notulis' => $validated['nama_notulis'] ?? '',
                'nim_notulis' => $validated['nim_notulis'] ?? '-',
                'nama_ketua' => $namaKetua,
                'nim_ketua' => $nimKetua,
                'nama_sekretaris' => $namaSekretaris,
                'nim_sekretaris' => $nimSekretaris,
            ];

            foreach ($template->getVariables() as $varName) {
                if (array_key_exists($varName, $values)) {
                    $template->setValue($varName, (string) $values[$varName]);
                }
            }
            foreach ($values as $key => $val) {
                $template->setValue($key, (string) $val);
            }

            // Jika memakai PclZip (ext-zip tidak aktif), hapus word/document.xml lama agar tidak duplikat di dalam arsip .docx
            if (! class_exists(\ZipArchive::class)) {
                $zipProp = (new \ReflectionObject($template))->getProperty('zipClass');
                $zipProp->setAccessible(true);
                $zipObj = $zipProp->getValue($template);
                if ($zipObj instanceof \PhpOffice\PhpWord\Shared\ZipArchive) {
                    $innerProp = (new \ReflectionObject($zipObj))->getProperty('zip');
                    $innerProp->setAccessible(true);
                    $pclZip = $innerProp->getValue($zipObj);
                    if ($pclZip && method_exists($pclZip, 'delete') && defined('PCLZIP_OPT_BY_NAME')) {
                        $pclZip->delete(PCLZIP_OPT_BY_NAME, 'word/document.xml');
                    }
                }
            }

            $activeTempDir = (is_dir($tempDir) && is_writable($tempDir)) ? $tempDir : sys_get_temp_dir();
            $tmpPath = tempnam($activeTempDir, 'himatekva_docx_');
            abort_if($tmpPath === false, 500, 'Gagal membuat berkas sementara untuk dokumen .docx.');
            $template->saveAs($tmpPath);
            $docxBytes = (string) file_get_contents($tmpPath);
            @unlink($tmpPath);

            $periodSeg = $this->files->periodSegment($activePeriod->nama);
            $stored = $this->files->storeContent(
                $docxBytes,
                "{$periodSeg}/Surat_Keluar",
                "{$templateConfig['prefix']}_{$keg}.docx"
            );

            $perihal = match ($validated['jenis_surat']) {
                'undangan' => 'Undangan '.$validated['nama_kegiatan'],
                'permohonan' => 'Permohonan '.$validated['jenis_permohonan'],
                'peminjaman' => 'Peminjaman '.$validated['jenis_peminjaman'],
                'terima_kasih' => 'Ucapan Terima Kasih - '.$validated['nama_penerima'],
                'delegasi' => 'Surat Delegasi '.$validated['nama_kegiatan'],
                'mandat' => 'Surat Mandat '.$validated['nama_kegiatan'],
                'tugas' => 'Surat Tugas '.$validated['nama_kegiatan'],
                'keterangan' => 'Surat Keterangan - '.$validated['nama_lengkap'],
                'keputusan' => 'Surat Keputusan: '.$validated['tentang'],
                'notulensi' => 'Notulensi Rapat: '.$validated['judul_rapat'],
            };

            $penerima = match ($validated['jenis_surat']) {
                'undangan' => $validated['nama_diundang'] ?? '-',
                'permohonan' => $validated['tujuan_instansi'] ?? '-',
                'peminjaman' => $validated['tujuan'] ?? '-',
                'terima_kasih' => $validated['nama_penerima'] ?? '-',
                'delegasi' => $validated['tujuan'] ?? '-',
                'mandat' => 'Penerima Mandat',
                'tugas' => 'Petugas Kegiatan',
                'keterangan' => $validated['nama_lengkap'] ?? '-',
                'keputusan' => 'Internal HIMATEKVA',
                'notulensi' => 'Internal HIMATEKVA',
            };

            $letter = Letter::create([
                'period_id' => $activePeriod->id,
                'category_id' => $category->id,
                'creator_id' => $request->user()->id,
                'sequence_id' => $sequence->id,
                'urutan' => $urutan,
                'nomor' => $nomor,
                'nama_kegiatan' => $validated['nama_kegiatan'] ?? $validated['judul_rapat'] ?? $validated['tentang'] ?? $validated['jenis_permohonan'] ?? $validated['jenis_peminjaman'] ?? $validated['keperluan'] ?? $perihal,
                'perihal' => $perihal,
                'penerima' => $penerima,
                'lampiran' => $validated['lampiran'] ?? '-',
                'tanggal' => $tanggal->toDateString(),
                'event_date' => $validated['event_date'] ?? null,
                'event_time' => $validated['event_time'] ?? null,
                'event_location' => $validated['event_location'] ?: ($validated['tempat'] ?? null),
                'klasifikasi' => 'umum',
                'lingkup' => $isPanitiaOnly
                    ? 'kepanitiaan'
                    : ($validated['jenis_surat'] === 'undangan' && ! empty($validated['nama_ketua_panitia']) ? 'kepanitiaan' : 'himpunan'),
                'status' => 'Bernomor',
            ]);

            $letterFile = LetterFile::create([
                'letter_id' => $letter->id,
                'jenis' => 'draf',
                'versi' => 1,
                'path' => $stored['path'],
                'hash' => $stored['hash'],
                'ukuran' => $stored['ukuran'],
                'nama_asli' => $stored['nama_asli'],
            ]);

            StatusHistory::create([
                'letter_id' => $letter->id,
                'user_id' => $request->user()->id,
                'dari' => null,
                'ke' => 'Bernomor',
                'catatan' => $isPanitiaOnly
                    ? 'Surat panitia (.docx) dibuat & diterbitkan nomor otomatis oleh Sekretaris Panitia (menunggu validasi akhir Sekretaris Umum): '.$nomor
                    : 'Surat otomatis (.docx) dibuat & disimpan ke Google Drive: '.$nomor,
                'waktu' => now(),
            ]);

            $this->files->log('Buat Surat Otomatis (DOCX)', 'letters', $letter->id, [
                'jenis_surat' => $validated['jenis_surat'],
                'nomor' => $nomor,
                'perihal' => $perihal,
                'berkas' => basename($stored['path']),
                'periode' => $activePeriod->nama,
                'pengguna' => $request->user()?->name,
                'waktu' => now()->toISOString(),
            ]);

            $createdLetter = $letter;
            $createdFile = $letterFile;
        });

        if ($createdLetter) {
            $creatorName = $request->user()?->name ?? 'Pengurus';
            $scopeNote = $createdLetter->lingkup === 'kepanitiaan' ? ' [Lingkup: Kepanitiaan]' : '';
            ActivityLog::record(
                'create',
                'Persuratan',
                "Menerbitkan nomor surat {$createdLetter->nomor} ({$createdLetter->perihal}) oleh {$creatorName}{$scopeNote}"
            );
        }

        $webhookUrl = config('services.google_sheets.webhook_url');
        if ($createdLetter && ! empty($webhookUrl)) {
            $driveFolderId = config('filesystems.disks.google.folderId');
            $linkDrive = $driveFolderId
                ? "https://drive.google.com/drive/folders/{$driveFolderId}"
                : ($createdFile
                    ? route('persuratan.letters.files.download', [$createdLetter->id, $createdFile->id])
                    : '');

            try {
                Http::timeout(5)->post($webhookUrl, [
                    'arah' => 'Keluar',
                    'nomor_surat' => $createdLetter->nomor,
                    'tanggal_surat' => $createdLetter->tanggal?->toDateString() ?? $tanggal->toDateString(),
                    'jenis_surat' => $validated['jenis_surat'],
                    'kode' => $category->kode,
                    'perihal' => $createdLetter->perihal,
                    'tujuan' => $createdLetter->penerima,
                    'link_drive' => $linkDrive,
                ]);
            } catch (\Throwable $e) {
                Log::warning('Gagal mengirim data Buku Agenda ke Google Sheets webhook.', [
                    'letter_id' => $createdLetter->id,
                    'nomor_surat' => $createdLetter->nomor,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return back()
            ->with('success', [
                'variant' => 'letter',
                'title' => 'Surat Otomatis (.docx) Berhasil Dibuat',
                'message' => 'File Word resmi bernomor '.($createdLetter?->nomor ?? '').' tersimpan ke Google Drive.',
            ])
            ->with('generated_letter', [
                'id' => $createdLetter?->id,
                'nomor' => $createdLetter?->nomor,
                'perihal' => $createdLetter?->perihal,
                'kode' => $category->kode,
                'berkas' => $createdFile?->nama_asli,
                'download_url' => $createdLetter && $createdFile
                    ? route('persuratan.letters.files.download', [$createdLetter->id, $createdFile->id])
                    : null,
                'archive_url' => route('arsip.folder', $category->kode),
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

    public function validateFinal(Letter $letter, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        if (! $letter->nomor) {
            throw ValidationException::withMessages(['letter' => 'Surat belum memiliki nomor resmi untuk divalidasi.']);
        }

        if (in_array($letter->status, ['Dibatalkan', 'Diarsipkan'], true)) {
            throw ValidationException::withMessages(['letter' => 'Surat dengan status '.$letter->status.' tidak dapat divalidasi ulang.']);
        }

        $dari = $letter->status;
        $letter->update(['status' => 'Diarsipkan']);

        StatusHistory::create([
            'letter_id' => $letter->id,
            'user_id' => auth()->id(),
            'dari' => $dari,
            'ke' => 'Diarsipkan',
            'catatan' => trim((string) ($validated['catatan'] ?? '')) ?: 'Hasil akhir surat (.docx) telah divalidasi & dinyatakan sesuai oleh Sekretaris Umum.',
            'waktu' => now(),
        ]);

        $this->files->log('Validasi Surat Akhir', 'letters', $letter->id, [
            'nomor' => $letter->nomor,
            'dari' => $dari,
            'ke' => 'Diarsipkan',
        ]);

        ActivityLog::record('update', 'Persuratan', "Memvalidasi & mengarsipkan surat {$letter->nomor}");

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Surat Divalidasi & Diarsipkan',
            'message' => "Surat {$letter->nomor} dinyatakan sesuai dan resmi diarsipkan.",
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

    public function destroy(Request $request, Letter $letter): RedirectResponse
    {
        $letter->load('files');
        $deletedFiles = [];
        foreach ($letter->files as $file) {
            $deletedFiles[] = [
                'berkas' => $this->files->displayName($file->path, $file->nama_asli),
                'file_terhapus' => $this->files->delete($file->path),
            ];
            $file->delete();
        }

        $this->files->log('Hapus Surat Keluar', 'letters', $letter->id, [
            'nomor' => $letter->nomor,
            'perihal' => $letter->perihal,
            'berkas' => collect($deletedFiles)->pluck('berkas')->implode(', '),
            'pengguna' => $request->user()?->name,
            'waktu' => now()->toISOString(),
        ]);

        $letter->delete();
        ActivityLog::record('delete', 'Persuratan', 'Menghapus surat keluar '.($letter->nomor ?? $letter->perihal));

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Surat Keluar Dihapus',
            'message' => 'Surat keluar beserta berkas fisiknya berhasil dihapus.',
        ]);
    }

    public function destroyFile(Request $request, Letter $letter, LetterFile $file): RedirectResponse
    {
        abort_unless($file->letter_id === $letter->id, 404);

        $filename = $this->files->displayName($file->path, $file->nama_asli);
        $deletedFile = $this->files->delete($file->path);

        $this->files->log('Hapus Berkas Surat', 'letter_files', $file->id, [
            'letter_id' => $letter->id,
            'nomor' => $letter->nomor,
            'versi' => $file->versi,
            'berkas' => $filename,
            'pengguna' => $request->user()?->name,
            'file_terhapus' => $deletedFile,
            'waktu' => now()->toISOString(),
        ]);

        $file->delete();
        ActivityLog::record('delete', 'Persuratan', "Menghapus berkas surat {$filename}");

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Berkas Surat Dihapus',
            'message' => "Berkas {$filename} berhasil dihapus dari penyimpanan.",
        ]);
    }

    public function downloadTemplate(Request $request, Template $template): SymfonyResponse
    {
        abort_unless(
            $request->user()?->status === 'aktif',
            403,
            'Akun Anda tidak aktif untuk mengunduh templat.'
        );

        $this->files->log('Unduh Templat DOCX', 'templates', $template->id, [
            'nama' => $template->nama,
            'versi' => $template->versi,
            'berkas' => basename($template->path),
        ]);

        return $this->files->serve($template->path, $this->files->displayName($template->path, basename($template->path)), 'attachment');
    }

    public function calendarIcs(Request $request, Letter $letter, CalendarIcsService $calendar): SymfonyResponse
    {
        abort_unless(
            $request->user()?->canViewLetter($letter) &&
            $this->files->canAccessClassification($letter->klasifikasi, $letter->creator_id, $letter->request?->unit_id),
            403,
            'Anda tidak memiliki hak akses untuk mengunduh jadwal surat ini.'
        );
        abort_if($letter->event_date === null, 404, 'Surat ini tidak memiliki jadwal kegiatan.');

        $nomorText = $letter->nomor ?: 'Belum bernomor';
        $description = "Nomor Surat: {$nomorText}\nTujuan: {$letter->penerima}";

        return $calendar->download(
            'letter-'.$letter->id.'@himatekva.unsulbar',
            $letter->perihal,
            $letter->event_date,
            $letter->event_time,
            $letter->event_location,
            $description,
            'agenda-surat-'.$letter->id.'.ics'
        );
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
            'event_date' => $letter->event_date?->toDateString(),
            'event_time' => $letter->event_time,
            'event_location' => $letter->event_location,
            'calendar_ics_url' => $letter->event_date ? route('persuratan.letters.calendar', $letter->id) : null,
            'periode' => $letter->period?->nama,
            'unit_pengaju' => $letter->request?->unit?->nama ?? $unitFromCreator ?? '—',
            'pemegang_saat_ini' => $holder,
            'current_step' => $currentStep,
            'is_overdue' => $isOverdue,
            'waiting_label' => $this->waitingLabel($hoursWaiting),
            'download_numbered_url' => route('persuratan.letters.download-numbered', $letter->id),
            'delete_url' => route('persuratan.letters.destroy', $letter->id),
            'can_issue_number' => $letter->nomor === null && ! in_array($letter->status, ['Dibatalkan', 'Diarsipkan'], true),
            'files' => $files->map(fn (LetterFile $file) => [
                'id' => $file->id,
                'jenis' => $file->jenis,
                'versi' => $file->versi,
                'nama_asli' => $file->nama_asli ?: basename($file->path),
                'ukuran' => $file->ukuran,
                'hash' => $file->hash,
                'has_file' => ! empty($file->path),
                'created_at' => $file->created_at?->toISOString(),
                'download_url' => route('persuratan.letters.files.download', [$letter->id, $file->id]),
                'preview_url' => route('persuratan.letters.files.preview', [$letter->id, $file->id]),
                'delete_url' => route('persuratan.letters.files.destroy', [$letter->id, $file->id]),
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
