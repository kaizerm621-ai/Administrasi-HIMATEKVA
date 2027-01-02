<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Document;
use App\Models\IncomingLetter;
use App\Models\Letter;
use App\Models\LetterFile;
use App\Models\Period;
use App\Services\PrivateFileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class ArchiveController extends Controller
{
    public function __construct(private readonly PrivateFileService $files) {}

    public function index(Request $request): Response
    {
        $items = $this->archiveItems()->filter(function (array $item) {
            return $this->files->canAccessClassification(
                $item['klasifikasi'] ?? 'umum',
                $item['owner_id'] ?? null,
                $item['unit_id'] ?? null,
            );
        })->values();

        $kpis = [
            'total' => $items->count(),
            'periode_aktif' => $items->filter(fn ($item) => $item['periode_status'] === 'aktif')->count(),
            'periode_tutup_lama' => $items->filter(fn ($item) => $item['periode_status'] === 'tutup' || $item['group'] === 'arsip_lama')->count(),
        ];

        $groupCounts = [
            'semua' => $items->count(),
            'surat_keluar' => $items->where('group', 'surat_keluar')->count(),
            'surat_masuk' => $items->where('group', 'surat_masuk')->count(),
            'dokumen_organisasi' => $items->where('group', 'dokumen_organisasi')->count(),
            'arsip_lama' => $items->where('group', 'arsip_lama')->count(),
        ];

        $folderStats = collect(['A', 'B', 'C', 'D', 'E'])->mapWithKeys(function (string $kode) use ($items) {
            $matched = $items->where('group', 'surat_keluar')->where('kode', $kode);

            return [
                $kode => [
                    'count' => $matched->count(),
                    'last_updated' => $matched->pluck('tanggal')->filter()->max(),
                ],
            ];
        })->merge([
            'surat_masuk' => [
                'count' => $items->where('group', 'surat_masuk')->count(),
                'last_updated' => $items->where('group', 'surat_masuk')->pluck('tanggal')->filter()->max(),
            ],
            'dokumen_organisasi' => [
                'count' => $items->where('group', 'dokumen_organisasi')->count(),
                'last_updated' => $items->where('group', 'dokumen_organisasi')->pluck('tanggal')->filter()->max(),
            ],
            'arsip_lama' => [
                'count' => $items->where('group', 'arsip_lama')->count(),
                'last_updated' => $items->where('group', 'arsip_lama')->pluck('tanggal')->filter()->max(),
            ],
        ])->all();

        $filters = [
            'tab' => in_array($request->input('tab'), ['semua', 'surat_keluar', 'surat_masuk', 'dokumen_organisasi', 'arsip_lama'], true)
                ? $request->input('tab') : 'semua',
            'q' => trim((string) $request->input('q', '')),
            'period_id' => $request->input('period_id', ''),
            'kode' => $request->input('kode', ''),
            'klasifikasi' => $request->input('klasifikasi', ''),
        ];

        $filtered = $items->filter(function (array $item) use ($filters) {
            if ($filters['tab'] !== 'semua' && $item['group'] !== $filters['tab']) {
                return false;
            }

            if ($filters['period_id'] !== '' && (string) $item['period_id'] !== (string) $filters['period_id']) {
                return false;
            }

            if ($filters['kode'] !== '' && $item['kode'] !== $filters['kode']) {
                return false;
            }

            if ($filters['klasifikasi'] !== '' && $item['klasifikasi'] !== $filters['klasifikasi']) {
                return false;
            }

            if ($filters['q'] !== '') {
                $q = Str::lower($filters['q']);
                $haystack = Str::lower(implode(' ', array_filter([
                    $item['nomor'],
                    $item['kode'],
                    $item['perihal'],
                    $item['keterangan'],
                    $item['periode'],
                    $item['berkas'],
                    $item['jenis_dokumen'],
                ])));

                if (! str_contains($haystack, $q)) {
                    return false;
                }
            }

            return true;
        });

        $perPage = 10;
        $page = max(1, (int) $request->input('page', 1));
        $paginator = new LengthAwarePaginator(
            $filtered->slice(($page - 1) * $perPage, $perPage)->values(),
            $filtered->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        $activePeriod = Period::where('status', 'aktif')->first();

        return Inertia::render('ArsipDigital/Index', [
            'items' => $paginator->items(),
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
            'filters' => $filters,
            'kpis' => $kpis,
            'groupCounts' => $groupCounts,
            'folderStats' => $folderStats,
            'activePeriodName' => $activePeriod?->nama ?? '2026/2027',
            'periods' => Period::orderByDesc('mulai')->get(['id', 'nama', 'status', 'mulai', 'selesai']),
            'categories' => Category::orderBy('kode')->get(['id', 'kode', 'nama']),
        ]);
    }

    public function folder(Request $request, string $kode): Response
    {
        $folderMeta = $this->resolveFolderMeta($kode);
        if (! $folderMeta) {
            abort(404);
        }

        $authorizedItems = $this->archiveItems()->filter(function (array $item) {
            return $this->files->canAccessClassification(
                $item['klasifikasi'] ?? 'umum',
                $item['owner_id'] ?? null,
                $item['unit_id'] ?? null,
            );
        })->values();

        $folderItems = $authorizedItems->filter(function (array $item) use ($folderMeta) {
            if ($item['group'] !== $folderMeta['group']) {
                return false;
            }
            if ($folderMeta['kode'] !== '' && $item['kode'] !== $folderMeta['kode']) {
                return false;
            }

            return true;
        })->values();

        $filters = [
            'q' => trim((string) $request->input('q', '')),
            'period_id' => $request->input('period_id', ''),
            'klasifikasi' => $request->input('klasifikasi', ''),
        ];

        $filtered = $folderItems->filter(function (array $item) use ($filters) {
            if ($filters['period_id'] !== '' && (string) $item['period_id'] !== (string) $filters['period_id']) {
                return false;
            }

            if ($filters['klasifikasi'] !== '' && $item['klasifikasi'] !== $filters['klasifikasi']) {
                return false;
            }

            if ($filters['q'] !== '') {
                $q = Str::lower($filters['q']);
                $haystack = Str::lower(implode(' ', array_filter([
                    $item['nomor'],
                    $item['kode'],
                    $item['perihal'],
                    $item['keterangan'],
                    $item['periode'],
                    $item['berkas'],
                    $item['jenis_dokumen'],
                ])));

                if (! str_contains($haystack, $q)) {
                    return false;
                }
            }

            return true;
        });

        $perPage = 10;
        $page = max(1, (int) $request->input('page', 1));
        $paginator = new LengthAwarePaginator(
            $filtered->slice(($page - 1) * $perPage, $perPage)->values(),
            $filtered->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return Inertia::render('ArsipDigital/Folder', [
            'folder' => [
                ...$folderMeta,
                'total_count' => $folderItems->count(),
            ],
            'items' => $paginator->items(),
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
            'filters' => $filters,
            'periods' => Period::orderByDesc('mulai')->get(['id', 'nama', 'status', 'mulai', 'selesai']),
            'categories' => Category::orderBy('kode')->get(['id', 'kode', 'nama']),
        ]);
    }

    private function resolveFolderMeta(string $rawKode): ?array
    {
        $upper = strtoupper($rawKode);
        $letterFolders = [
            'A' => ['title' => 'A · Internal', 'subtitle' => 'Surat keluar internal: undangan, pemberitahuan & rapat'],
            'B' => ['title' => 'B · Eksternal', 'subtitle' => 'Surat keluar eksternal: permohonan, peminjaman & kerja sama'],
            'C' => ['title' => 'C · Tugas/Mandat', 'subtitle' => 'Surat tugas & mandat delegasi kegiatan'],
            'D' => ['title' => 'D · Sertifikat', 'subtitle' => 'Sertifikat kegiatan organisasi'],
            'E' => ['title' => 'E · Keputusan', 'subtitle' => 'Surat Keputusan (SK) kepengurusan & kepanitiaan'],
        ];

        if (isset($letterFolders[$upper])) {
            $categoryId = Category::where('kode', $upper)->value('id');

            return [
                'slug' => $upper,
                'kode' => $upper,
                'group' => 'surat_keluar',
                'title' => $letterFolders[$upper]['title'],
                'subtitle' => $letterFolders[$upper]['subtitle'],
                'category_id' => $categoryId,
            ];
        }

        $normalized = strtolower(str_replace('_', '-', $rawKode));
        $specialFolders = [
            'surat-masuk' => [
                'slug' => 'surat-masuk',
                'kode' => '',
                'group' => 'surat_masuk',
                'title' => 'Surat Masuk',
                'subtitle' => 'Arsip surat masuk dari instansi / eksternal',
                'category_id' => null,
            ],
            'dokumen-organisasi' => [
                'slug' => 'dokumen-organisasi',
                'kode' => '',
                'group' => 'dokumen_organisasi',
                'title' => 'Dokumen Organisasi',
                'subtitle' => 'Proposal, LPJ, notulensi, dan dokumen periode aktif',
                'category_id' => null,
            ],
            'arsip-lama' => [
                'slug' => 'arsip-lama',
                'kode' => '',
                'group' => 'arsip_lama',
                'title' => 'Arsip Lama',
                'subtitle' => 'Arsip periode kepengurusan sebelumnya (hanya baca)',
                'category_id' => null,
            ],
        ];

        return $specialFolders[$normalized] ?? null;
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'period_id' => ['required', 'exists:periods,id'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'jenis_dokumen' => ['required', 'in:LPJ,Proposal,Notulensi,Arsip Lama,Lainnya'],
            'judul' => ['required', 'string', 'max:255'],
            'nomor_asli' => ['nullable', 'string', 'max:255'],
            'klasifikasi' => ['required', 'in:umum,unit,keuangan,terbatas'],
            'berkas' => [
                'required',
                'file',
                'mimes:pdf,doc,docx,xls,xlsx,csv,ppt,pptx,jpg,jpeg,png,webp,zip,rar,txt',
                'max:5120',
            ],
        ]);

        $period = Period::whereKey($validated['period_id'])->firstOrFail();
        $periodSeg = $this->files->periodSegment($period->nama);
        $jenisSeg = preg_replace('/[^a-zA-Z0-9_-]/', '_', $validated['jenis_dokumen']);
        $stored = $this->files->store($validated['berkas'], "{$periodSeg}/{$jenisSeg}");

        $document = Document::create([
            ...$validated,
            'uploader_id' => auth()->id(),
            'path' => $stored['path'],
            'hash' => $stored['hash'],
        ]);

        $this->files->log('Unggah Dokumen Arsip', 'documents', $document->id, [
            'judul' => $document->judul,
            'jenis_dokumen' => $document->jenis_dokumen,
            'klasifikasi' => $document->klasifikasi,
            'hash' => $stored['hash'],
        ]);

        ActivityLog::record('upload', 'Arsip', "Mengunggah dokumen arsip {$document->judul} ({$document->jenis_dokumen})");

        return back()->with('success', [
            'variant' => 'archive',
            'title' => 'Dokumen berhasil diarsipkan',
            'message' => 'Tersimpan di Arsip Digital & tercatat di Log Audit',
        ]);
    }

    public function preview(string $source, int $id): SymfonyResponse
    {
        return $this->serveItem($source, $id, 'Pratinjau Berkas Privat', 'inline');
    }

    public function download(string $source, int $id): SymfonyResponse
    {
        return $this->serveItem($source, $id, 'Unduh Berkas Privat', 'attachment');
    }

    public function destroy(Request $request, string $source, int $id): RedirectResponse
    {
        if ($source === 'document') {
            $doc = Document::findOrFail($id);
            $filename = $this->files->displayName($doc->path);
            $deletedFile = $this->files->delete($doc->path);

            $this->files->log('Hapus Dokumen Arsip', 'documents', $doc->id, [
                'berkas' => $filename,
                'judul' => $doc->judul,
                'jenis_dokumen' => $doc->jenis_dokumen,
                'pengguna' => $request->user()?->name,
                'file_terhapus' => $deletedFile,
                'waktu' => now()->toISOString(),
            ]);

            $doc->delete();
            ActivityLog::record('delete', 'Arsip', "Menghapus dokumen arsip {$doc->judul}");
        } elseif ($source === 'incoming-letter') {
            $incoming = IncomingLetter::findOrFail($id);
            $filename = $this->files->displayName($incoming->path);
            $deletedFile = $this->files->delete($incoming->path);

            $this->files->log('Hapus Surat Masuk', 'incoming_letters', $incoming->id, [
                'berkas' => $filename,
                'nomor_asal' => $incoming->nomor_asal,
                'perihal' => $incoming->perihal,
                'pengguna' => $request->user()?->name,
                'file_terhapus' => $deletedFile,
                'waktu' => now()->toISOString(),
            ]);

            $incoming->delete();
            ActivityLog::record('delete', 'Arsip', "Menghapus surat masuk {$incoming->nomor_asal} ({$incoming->perihal})");
        } elseif ($source === 'letter') {
            $letter = Letter::with('files')->findOrFail($id);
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
            ActivityLog::record('delete', 'Arsip', 'Menghapus surat keluar '.($letter->nomor ?? $letter->perihal));
        } else {
            abort(404, 'Sumber arsip tidak dikenal.');
        }

        return back()->with('success', [
            'variant' => 'archive',
            'title' => 'Dokumen Dihapus',
            'message' => 'Dokumen beserta berkas fisiknya berhasil dihapus dan dicatat di Log Audit.',
        ]);
    }

    private function serveItem(string $source, int $id, string $aksi, string $disposition): SymfonyResponse
    {
        [$path, $nama, $objek, $objekId, $detail] = $this->resolveSource($source, $id);

        $this->files->log($aksi, $objek, $objekId, [
            ...$detail,
            'berkas' => $nama,
            'tersedia' => $this->files->exists($path),
        ]);

        return $this->files->serve($path, $nama, $disposition);
    }

    /**
     * @return array{0: ?string, 1: string, 2: string, 3: int, 4: array<string, mixed>}
     */
    private function resolveSource(string $source, int $id): array
    {
        return match ($source) {
            'letter' => $this->resolveLetter($id),
            'incoming-letter' => $this->resolveIncomingLetter($id),
            'document' => $this->resolveDocument($id),
            default => abort(404, 'Sumber arsip tidak dikenal.'),
        };
    }

    /** @return array{0: ?string, 1: string, 2: string, 3: int, 4: array<string, mixed>} */
    private function resolveLetter(int $id): array
    {
        $letter = Letter::with(['files', 'request'])->findOrFail($id);
        abort_unless(
            $this->files->canAccessClassification($letter->klasifikasi, $letter->creator_id, $letter->request?->unit_id),
            403,
            'Anda tidak memiliki hak akses untuk surat dengan klasifikasi ini.'
        );
        /** @var ?LetterFile $file */
        $file = $letter->files
            ->sortByDesc(fn (LetterFile $f) => ($f->jenis === 'final' ? 1000000 : 0) + $f->versi)
            ->first();

        return [
            $file?->path,
            $this->files->displayName($file?->path, $file?->nama_asli),
            'letters',
            $letter->id,
            ['nomor' => $letter->nomor, 'perihal' => $letter->perihal, 'versi' => $file?->versi, 'hash' => $file?->hash],
        ];
    }

    /** @return array{0: ?string, 1: string, 2: string, 3: int, 4: array<string, mixed>} */
    private function resolveIncomingLetter(int $id): array
    {
        $incoming = IncomingLetter::findOrFail($id);
        abort_unless(
            $this->files->canAccessClassification('umum', $incoming->recorder_id),
            403,
            'Anda tidak memiliki hak akses untuk surat masuk ini.'
        );

        return [
            $incoming->path,
            $this->files->displayName($incoming->path, $incoming->nomor_asal.' - '.$incoming->perihal),
            'incoming_letters',
            $incoming->id,
            ['nomor_asal' => $incoming->nomor_asal, 'pengirim' => $incoming->pengirim, 'hash' => $incoming->hash],
        ];
    }

    /** @return array{0: ?string, 1: string, 2: string, 3: int, 4: array<string, mixed>} */
    private function resolveDocument(int $id): array
    {
        $document = Document::findOrFail($id);
        abort_unless(
            $this->files->canAccessClassification($document->klasifikasi, $document->uploader_id),
            403,
            'Anda tidak memiliki hak akses untuk dokumen dengan klasifikasi ini.'
        );

        return [
            $document->path,
            $this->files->displayName($document->path, $document->judul),
            'documents',
            $document->id,
            ['judul' => $document->judul, 'jenis_dokumen' => $document->jenis_dokumen, 'hash' => $document->hash],
        ];
    }

    /**
     * Gabungkan seluruh arsip dari tabel letters, incoming_letters, dan documents.
     * Semua nilai berasal dari MySQL tanpa data dummy.
     *
     * @return Collection<int, array<string, mixed>>
     */
    private function archiveItems(): Collection
    {
        $letters = Letter::query()
            ->with(['category', 'period', 'files'])
            ->where('status', '!=', 'Dibatalkan')
            ->orderByDesc('tanggal')
            ->orderByDesc('id')
            ->get();

        $incomingLetters = IncomingLetter::query()
            ->with('period')
            ->orderByDesc('tanggal_terima')
            ->orderByDesc('id')
            ->get();

        $documents = Document::query()
            ->with(['period', 'category', 'uploader'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $items = collect();

        foreach ($letters as $letter) {
            /** @var ?LetterFile $file */
            $file = $letter->files
                ->sortByDesc(fn (LetterFile $f) => ($f->jenis === 'final' ? 1000000 : 0) + $f->versi)
                ->first();

            $items->push([
                'key' => 'letter-'.$letter->id,
                'source_type' => 'letter',
                'source_id' => $letter->id,
                'group' => 'surat_keluar',
                'nomor' => $letter->nomor,
                'kode' => $letter->category?->kode,
                'kategori_nama' => $letter->category?->nama,
                'perihal' => $letter->perihal,
                'keterangan' => 'Penerima: '.$letter->penerima,
                'periode' => $letter->period?->nama ?? '—',
                'period_id' => $letter->period_id,
                'periode_status' => $letter->period?->status ?? 'tutup',
                'klasifikasi' => $letter->klasifikasi,
                'jenis_dokumen' => 'Surat Keluar',
                'status' => $letter->status,
                'tanggal' => $letter->tanggal?->toDateString(),
                'berkas' => $file ? $this->files->displayName($file->path, $file->nama_asli) : null,
                'berkas_ext' => $file?->path ? strtoupper(pathinfo($file->path, PATHINFO_EXTENSION)) : 'PDF',
                'berkas_ukuran' => $file?->ukuran,
                'hash' => $file?->hash,
                'has_file' => $file ? $this->files->exists($file->path) : false,
                'owner_id' => $letter->creator_id,
                'unit_id' => $letter->request?->unit_id,
                'detail_url' => route('persuratan.index', ['letter' => $letter->id]),
                'preview_url' => route('arsip.preview', ['letter', $letter->id]),
                'download_url' => route('arsip.download', ['letter', $letter->id]),
                'delete_url' => route('arsip.destroy', ['letter', $letter->id]),
            ]);
        }

        foreach ($incomingLetters as $incoming) {
            $items->push([
                'key' => 'incoming-letter-'.$incoming->id,
                'source_type' => 'incoming-letter',
                'source_id' => $incoming->id,
                'group' => 'surat_masuk',
                'nomor' => $incoming->nomor_asal,
                'kode' => null,
                'kategori_nama' => null,
                'perihal' => $incoming->perihal,
                'keterangan' => 'Pengirim: '.$incoming->pengirim,
                'periode' => $incoming->period?->nama ?? '—',
                'period_id' => $incoming->period_id,
                'periode_status' => $incoming->period?->status ?? 'tutup',
                'klasifikasi' => 'umum',
                'jenis_dokumen' => 'Surat Masuk',
                'status' => null,
                'tanggal' => $incoming->tanggal_terima?->toDateString(),
                'berkas' => $this->files->displayName($incoming->path),
                'berkas_ext' => $incoming->path ? strtoupper(pathinfo($incoming->path, PATHINFO_EXTENSION)) : 'PDF',
                'berkas_ukuran' => $this->files->size($incoming->path),
                'hash' => $incoming->hash,
                'has_file' => $this->files->exists($incoming->path),
                'owner_id' => $incoming->recorder_id,
                'unit_id' => null,
                'detail_url' => null,
                'preview_url' => route('arsip.preview', ['incoming-letter', $incoming->id]),
                'download_url' => route('arsip.download', ['incoming-letter', $incoming->id]),
                'delete_url' => route('arsip.destroy', ['incoming-letter', $incoming->id]),
            ]);
        }

        foreach ($documents as $document) {
            $isOld = $document->jenis_dokumen === 'Arsip Lama' || $document->period?->status === 'tutup';

            $items->push([
                'key' => 'document-'.$document->id,
                'source_type' => 'document',
                'source_id' => $document->id,
                'group' => $isOld ? 'arsip_lama' : 'dokumen_organisasi',
                'nomor' => $document->nomor_asli,
                'kode' => $document->category?->kode,
                'kategori_nama' => $document->category?->nama,
                'perihal' => $document->judul,
                'keterangan' => 'Diunggah oleh: '.($document->uploader?->name ?? '—'),
                'periode' => $document->period?->nama ?? '—',
                'period_id' => $document->period_id,
                'periode_status' => $document->period?->status ?? 'tutup',
                'klasifikasi' => $document->klasifikasi,
                'jenis_dokumen' => $document->jenis_dokumen,
                'status' => null,
                'tanggal' => $document->created_at?->toDateString(),
                'berkas' => $this->files->displayName($document->path),
                'berkas_ext' => $document->path ? strtoupper(pathinfo($document->path, PATHINFO_EXTENSION)) : 'PDF',
                'berkas_ukuran' => $this->files->size($document->path),
                'hash' => $document->hash,
                'has_file' => $this->files->exists($document->path),
                'owner_id' => $document->uploader_id,
                'unit_id' => null,
                'detail_url' => null,
                'preview_url' => route('arsip.preview', ['document', $document->id]),
                'download_url' => route('arsip.download', ['document', $document->id]),
                'delete_url' => route('arsip.destroy', ['document', $document->id]),
            ]);
        }

        return $items->sortByDesc('tanggal')->values();
    }
}
