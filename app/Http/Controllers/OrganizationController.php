<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Assignment;
use App\Models\AuditLog;
use App\Models\Letter;
use App\Models\NumberSequence;
use App\Models\Period;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function index(Request $request): Response
    {
        $activePeriod = Period::where('status', 'aktif')->first();
        $closedPeriods = Period::where('status', 'tutup')
            ->orderByDesc('selesai')
            ->get()
            ->map(fn (Period $p) => [
                'id' => $p->id,
                'nama' => $p->nama,
                'mulai' => $p->mulai?->translatedFormat('d M Y'),
                'selesai' => $p->selesai?->translatedFormat('d M Y'),
            ]);

        $assignments = $activePeriod
            ? Assignment::with(['user', 'unit'])
                ->where('period_id', $activePeriod->id)
                ->orderByDesc('admin')
                ->orderBy('id')
                ->get()
                ->map(fn (Assignment $a) => [
                    'id' => $a->id,
                    'user_id' => $a->user_id,
                    'name' => $a->user?->name ?? '—',
                    'email' => $a->user?->email ?? '—',
                    'status' => $a->user?->status ?? 'nonaktif',
                    'unit_id' => $a->unit_id,
                    'unit_nama' => $a->unit?->nama ?? '—',
                    'peran' => $a->peran,
                    'admin' => (bool) $a->admin,
                ])
            : collect();

        $activeAdminCount = $assignments->filter(function ($a) {
            return $a['status'] === 'aktif' && ($a['admin'] || $a['peran'] === 'sekretaris_umum');
        })->count();

        $openLettersCount = $activePeriod
            ? Letter::where('period_id', $activePeriod->id)
                ->whereIn('status', ['Draf', 'Diajukan', 'Perlu Revisi', 'Bernomor'])
                ->count()
            : 0;

        $missingFinalFilesCount = $activePeriod
            ? Letter::where('period_id', $activePeriod->id)
                ->where('status', 'Bernomor')
                ->whereDoesntHave('files', fn ($q) => $q->where('jenis', 'final'))
                ->count()
            : 0;

        $targetYear = $activePeriod?->mulai?->year ?? now()->year;
        $numberSequences = NumberSequence::where('tahun', $targetYear)
            ->orderBy('kode_jenis')
            ->get()
            ->map(fn (NumberSequence $seq) => [
                'id' => $seq->id,
                'tahun' => $seq->tahun,
                'kode_jenis' => $seq->kode_jenis,
                'urutan_terakhir' => $seq->urutan_terakhir,
                'format' => $seq->format,
            ]);

        $auditLogs = AuditLog::with('user')
            ->orderByDesc('waktu')
            ->limit(50)
            ->get()
            ->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'user_name' => $log->user?->name ?? 'Sistem',
                'aksi' => $log->aksi,
                'objek' => $log->objek,
                'objek_id' => $log->objek_id,
                'detail' => $log->detail,
                'waktu' => $log->waktu?->translatedFormat('d M Y, H:i') ?? '—',
                'waktu_date' => $log->waktu?->toDateString(),
            ]);

        return Inertia::render('Organisasi/Index', [
            'activePeriodData' => $activePeriod ? [
                'id' => $activePeriod->id,
                'nama' => $activePeriod->nama,
                'mulai' => $activePeriod->mulai?->translatedFormat('d M Y'),
                'selesai' => $activePeriod->selesai?->translatedFormat('d M Y'),
            ] : null,
            'closedPeriods' => $closedPeriods,
            'assignments' => $assignments,
            'units' => Unit::orderBy('nama')->get(['id', 'nama', 'jenis']),
            'checklist' => [
                'open_letters_count' => $openLettersCount,
                'missing_final_files_count' => $missingFinalFilesCount,
                'active_admin_count' => $activeAdminCount,
                'min_admin_met' => $activeAdminCount >= 2,
                'can_close_period' => $activePeriod !== null
                    && $openLettersCount === 0
                    && $missingFinalFilesCount === 0
                    && $activeAdminCount >= 2,
            ],
            'numberSequences' => $numberSequences,
            'targetYear' => $targetYear,
            'auditLogs' => $auditLogs,
        ]);
    }

    public function templatesIndex(): Response
    {
        return Inertia::render('TemplateSurat/Index', [
            'systemTemplates' => $this->buildSystemTemplates(),
        ]);
    }

    public function storeMember(Request $request): RedirectResponse
    {
        $activePeriod = Period::where('status', 'aktif')->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['nullable', 'string', 'min:8'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'peran' => ['required', Rule::in(['ketua', 'sekretaris_umum', 'sekretaris_panitia', 'bidang', 'bendahara', 'pengurus'])],
            'admin' => ['boolean'],
        ]);

        DB::transaction(function () use ($validated, $activePeriod, $request) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password'] ?: 'password123'),
                'status' => 'aktif',
                'email_verified_at' => now(),
            ]);

            $assignment = Assignment::create([
                'user_id' => $user->id,
                'period_id' => $activePeriod->id,
                'unit_id' => $validated['unit_id'] ?? null,
                'peran' => $validated['peran'],
                'admin' => (bool) ($validated['admin'] ?? false),
            ]);

            AuditLog::create([
                'user_id' => $request->user()->id,
                'aksi' => 'menambahkan pengurus baru',
                'objek' => 'Assignment',
                'objek_id' => $assignment->id,
                'detail' => [
                    'nama' => $user->name,
                    'email' => $user->email,
                    'peran' => $assignment->peran,
                    'admin' => $assignment->admin,
                ],
                'waktu' => now(),
            ]);

            ActivityLog::record(
                'create',
                'Organisasi',
                "Menambahkan pengurus {$user->name} ({$user->email}) sebagai {$assignment->peran}",
                $request->user()->id,
                $request->ip()
            );
        });

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Pengaturan Berhasil Disimpan',
            'message' => 'Penugasan pengurus berhasil disimpan & tercatat di Log Audit.',
        ]);
    }

    public function updateMember(Request $request, Assignment $assignment): RedirectResponse
    {
        $validated = $request->validate([
            'unit_id' => ['nullable', 'exists:units,id'],
            'peran' => ['required', Rule::in(['ketua', 'sekretaris_umum', 'sekretaris_panitia', 'bidang', 'bendahara', 'pengurus'])],
            'admin' => ['required', 'boolean'],
            'status' => ['required', Rule::in(['aktif', 'nonaktif'])],
        ]);

        $user = $assignment->user;
        $wasActiveAdmin = $user->status === 'aktif' && ($assignment->admin || $assignment->peran === 'sekretaris_umum');
        $willBeActiveAdmin = $validated['status'] === 'aktif' && ((bool) $validated['admin'] || $validated['peran'] === 'sekretaris_umum');

        if ($wasActiveAdmin && ! $willBeActiveAdmin) {
            $activeAdminCount = Assignment::where('period_id', $assignment->period_id)
                ->whereHas('user', fn ($q) => $q->where('status', 'aktif'))
                ->where(fn ($q) => $q->where('admin', true)->orWhere('peran', 'sekretaris_umum'))
                ->count();

            if ($activeAdminCount <= 2) {
                return back()->withErrors([
                    'admin' => 'Saat ini hanya tersisa 2 Admin Aktif. Hak Admin terakhir tidak dapat dicabut sebelum menunjuk Admin pengganti.',
                ]);
            }
        }

        DB::transaction(function () use ($validated, $assignment, $request, $user) {
            $oldData = [
                'peran' => $assignment->peran,
                'admin' => (bool) $assignment->admin,
                'status' => $user->status,
            ];

            $assignment->update([
                'unit_id' => $validated['unit_id'] ?? null,
                'peran' => $validated['peran'],
                'admin' => (bool) $validated['admin'],
            ]);

            $user->update([
                'status' => $validated['status'],
            ]);

            AuditLog::create([
                'user_id' => $request->user()->id,
                'aksi' => 'memperbarui penugasan pengurus',
                'objek' => 'Assignment',
                'objek_id' => $assignment->id,
                'detail' => [
                    'nama' => $user->name,
                    'sebelum' => $oldData,
                    'sesudah' => $validated,
                ],
                'waktu' => now(),
            ]);

            ActivityLog::record(
                'update',
                'Organisasi',
                "Memperbarui penugasan {$user->name} (peran: {$validated['peran']}, status: {$validated['status']})",
                $request->user()->id,
                $request->ip()
            );
        });

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Pengaturan Berhasil Disimpan',
            'message' => 'Penugasan pengurus berhasil disimpan & tercatat di Log Audit.',
        ]);
    }

    public function updateNumberFormat(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'tahun' => ['required', 'integer'],
            'format' => ['required', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($validated, $request) {
            NumberSequence::where('tahun', $validated['tahun'])
                ->update(['format' => $validated['format']]);

            AuditLog::create([
                'user_id' => $request->user()->id,
                'aksi' => 'memperbarui format penomoran surat',
                'objek' => 'NumberSequence',
                'objek_id' => null,
                'detail' => $validated,
                'waktu' => now(),
            ]);

            ActivityLog::record(
                'update',
                'Organisasi',
                "Memperbarui format penomoran surat tahun {$validated['tahun']}",
                $request->user()->id,
                $request->ip()
            );
        });

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Pengaturan Berhasil Disimpan',
            'message' => 'Format penomoran surat berhasil diperbarui & tercatat di Log Audit.',
        ]);
    }

    public function closePeriod(Request $request): RedirectResponse
    {
        $activePeriod = Period::where('status', 'aktif')->firstOrFail();

        $openLettersCount = Letter::where('period_id', $activePeriod->id)
            ->whereIn('status', ['Draf', 'Diajukan', 'Perlu Revisi', 'Bernomor'])
            ->count();

        $missingFinalFilesCount = Letter::where('period_id', $activePeriod->id)
            ->where('status', 'Bernomor')
            ->whereDoesntHave('files', fn ($q) => $q->where('jenis', 'final'))
            ->count();

        $activeAdminCount = Assignment::where('period_id', $activePeriod->id)
            ->whereHas('user', fn ($q) => $q->where('status', 'aktif'))
            ->where(fn ($q) => $q->where('admin', true)->orWhere('peran', 'sekretaris_umum'))
            ->count();

        if ($openLettersCount > 0 || $missingFinalFilesCount > 0 || $activeAdminCount < 2) {
            return back()->withErrors([
                'period' => 'Checklist tutup periode belum terpenuhi. Pastikan tidak ada surat terbuka, berkas final lengkap, dan minimal 2 admin aktif.',
            ]);
        }

        DB::transaction(function () use ($activePeriod, $request) {
            $activePeriod->update(['status' => 'tutup']);

            AuditLog::create([
                'user_id' => $request->user()->id,
                'aksi' => 'menutup periode kepengurusan',
                'objek' => 'Period',
                'objek_id' => $activePeriod->id,
                'detail' => ['nama' => $activePeriod->nama],
                'waktu' => now(),
            ]);

            ActivityLog::record(
                'update',
                'Organisasi',
                "Menutup periode kepengurusan {$activePeriod->nama}",
                $request->user()->id,
                $request->ip()
            );
        });

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Pengaturan Berhasil Disimpan',
            'message' => 'Periode '.$activePeriod->nama.' ditutup dan kini hanya baca; perubahan tercatat di Log Audit.',
        ]);
    }

    public function downloadSystemTemplate(string $slug)
    {
        $meta = $this->systemTemplateRegistry()[$slug] ?? null;
        abort_unless($meta !== null, 404);
        abort_unless(is_file($meta['path']), 404, 'File template belum tersedia.');

        return response()->download($meta['path'], $meta['filename']);
    }

    public function updateSystemTemplate(Request $request, string $slug): RedirectResponse
    {
        $meta = $this->systemTemplateRegistry()[$slug] ?? null;
        abort_unless($meta !== null, 404);

        $isImage = $meta['type'] === 'image';
        $request->validate([
            'file' => [
                'required',
                'file',
                'max:5120',
                $isImage ? 'mimes:png,jpg,jpeg' : 'mimes:docx',
            ],
        ], [
            'file.required' => 'Pilih file template baru terlebih dahulu.',
            'file.max' => 'Ukuran file maksimal 5 MB.',
            'file.mimes' => $isImage
                ? 'Format background sertifikat harus PNG atau JPG.'
                : 'Format template surat harus .docx.',
        ]);

        $uploaded = $request->file('file');
        $targetDir = dirname($meta['path']);
        if (! is_dir($targetDir)) {
            mkdir($targetDir, 0755, true);
        }

        $uploaded->move($targetDir, basename($meta['path']));

        AuditLog::create([
            'user_id' => $request->user()->id,
            'aksi' => 'mengganti template sistem',
            'objek' => 'SystemTemplate',
            'objek_id' => null,
            'detail' => ['slug' => $slug, 'filename' => $meta['filename']],
            'waktu' => now(),
        ]);

        ActivityLog::record(
            'update',
            'Template',
            "Mengganti template {$meta['filename']}",
            $request->user()->id,
            $request->ip()
        );

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Template Berhasil Diperbarui',
            'message' => "File {$meta['filename']} berhasil diganti dan langsung aktif.",
        ]);
    }

    private function buildSystemTemplates(): array
    {
        return collect($this->systemTemplateRegistry())
            ->map(function (array $meta, string $slug) {
                $exists = is_file($meta['path']);

                return [
                    'slug' => $slug,
                    'name' => $meta['name'],
                    'filename' => $meta['filename'],
                    'type' => $meta['type'],
                    'exists' => $exists,
                    'size' => $exists ? (int) filesize($meta['path']) : null,
                    'updated_at' => $exists ? date('d M Y, H:i', filemtime($meta['path'])) : null,
                    'placeholders' => $meta['placeholders'],
                    'download_url' => route('template-surat.download', $slug),
                    'update_url' => route('template-surat.update', $slug),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return array<string, array{name: string, filename: string, type: string, path: string, placeholders: string[]}>
     */
    private function systemTemplateRegistry(): array
    {
        return [
            'surat-undangan' => [
                'name' => 'Surat Undangan',
                'filename' => 'surat-undangan.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-undangan.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{lampiran}}', '{{tanggal_surat}}', '{{nama_diundang}}', '{{nama_kegiatan}}', '{{hari_tanggal}}', '{{pukul}}', '{{tempat}}', '{{nama_ketua_panitia}}', '{{nim_ketua_panitia}}', '{{nama_sekretaris_panitia}}', '{{nim_sekretaris_panitia}}', '{{nama_ketua}}', '{{nim_ketua}}'],
            ],
            'surat-permohonan' => [
                'name' => 'Surat Permohonan',
                'filename' => 'surat-permohonan.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-permohonan.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{lampiran}}', '{{jenis_permohonan}}', '{{tanggal_surat}}', '{{tujuan_instansi}}', '{{rincian_acara}}', '{{hari_tanggal}}', '{{tempat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'surat-delegasi' => [
                'name' => 'Surat Delegasi',
                'filename' => 'surat-delegasi.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-delegasi.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{lampiran}}', '{{tujuan}}', '{{dasar_delegasi}}', '{{jumlah_delegasi}}', '{{#delegasi}}', '{{no}}', '{{nama}}', '{{nim}}', '{{angkatan}}', '{{/delegasi}}', '{{nama_kegiatan}}', '{{penyelenggara}}', '{{hari_tanggal}}', '{{tempat}}', '{{tanggal_surat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'surat-keterangan' => [
                'name' => 'Surat Keterangan',
                'filename' => 'surat-keterangan.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-keterangan.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{nama_lengkap}}', '{{nim}}', '{{jabatan}}', '{{periode}}', '{{keperluan}}', '{{tanggal_surat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'surat-keputusan' => [
                'name' => 'Surat Keputusan (SK)',
                'filename' => 'surat-keputusan.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-keputusan.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{tentang}}', '{{menimbang}}', '{{mengingat}}', '{{memperhatikan}}', '{{keputusan_pertama}}', '{{keputusan_kedua}}', '{{keputusan_ketiga}}', '{{judul_lampiran}}', '{{no}}', '{{nama_anggota}}', '{{nim_anggota}}', '{{jabatan_anggota}}', '{{tanggal_surat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'surat-mandat' => [
                'name' => 'Surat Mandat',
                'filename' => 'surat-mandat.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-mandat.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{no}}', '{{nama_penerima}}', '{{jabatan_mandat}}', '{{nama_kegiatan}}', '{{penyelenggara}}', '{{hari_tanggal}}', '{{pukul}}', '{{tempat}}', '{{tanggal_surat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'surat-peminjaman' => [
                'name' => 'Surat Peminjaman',
                'filename' => 'surat-peminjaman.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-peminjaman.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{lampiran}}', '{{jenis_peminjaman}}', '{{tujuan}}', '{{nama_kegiatan}}', '{{penyelenggara}}', '{{hari_tanggal}}', '{{pukul}}', '{{tempat}}', '{{no}}', '{{nama_barang}}', '{{jumlah}}', '{{keterangan}}', '{{tanggal_surat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'surat-tugas' => [
                'name' => 'Surat Tugas',
                'filename' => 'surat-tugas.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-tugas.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{no}}', '{{nama_petugas}}', '{{nim_petugas}}', '{{jabatan_petugas}}', '{{nama_kegiatan}}', '{{penyelenggara}}', '{{hari_tanggal}}', '{{pukul}}', '{{tempat}}', '{{tanggal_surat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'surat-ucapan-terima-kasih' => [
                'name' => 'Ucapan Terima Kasih',
                'filename' => 'surat-ucapan-terima-kasih.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/surat-ucapan-terima-kasih.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{lampiran}}', '{{nama_penerima}}', '{{bentuk_dukungan}}', '{{nama_kegiatan}}', '{{penyelenggara}}', '{{hari_tanggal}}', '{{tempat}}', '{{tanggal_surat}}', '{{nama_ketua}}', '{{nim_ketua}}', '{{nama_sekretaris}}', '{{nim_sekretaris}}'],
            ],
            'notulensi-rapat' => [
                'name' => 'Notulensi Rapat',
                'filename' => 'notulensi-rapat.docx',
                'type' => 'docx',
                'path' => storage_path('app/templates/notulensi-rapat.docx'),
                'placeholders' => ['{{kode}}', '{{urut}}', '{{keg}}', '{{bln}}', '{{thn}}', '{{judul_rapat}}', '{{hari_tanggal}}', '{{pukul}}', '{{tempat}}', '{{pimpinan_rapat}}', '{{nim_pimpinan}}', '{{jumlah_hadir}}', '{{pembahasan}}', '{{keputusan}}', '{{tanggal_surat}}', '{{nama_notulis}}', '{{nim_notulis}}'],
            ],
            'sertifikat-bg' => [
                'name' => 'Background Sertifikat',
                'filename' => 'sertifikat-bg.png',
                'type' => 'image',
                'path' => public_path('images/sertifikat-bg.png'),
                'placeholders' => ['Digunakan sebagai gambar latar sertifikat kegiatan (PNG/JPG, maks. 5 MB).'],
            ],
        ];
    }
}
