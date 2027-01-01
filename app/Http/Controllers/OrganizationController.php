<?php

namespace App\Http\Controllers;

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
    public function index(): Response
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
        });

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Pengaturan Berhasil Disimpan',
            'message' => 'Periode '.$activePeriod->nama.' ditutup dan kini hanya baca; perubahan tercatat di Log Audit.',
        ]);
    }
}
