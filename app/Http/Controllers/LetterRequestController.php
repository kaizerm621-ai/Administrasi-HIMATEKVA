<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Letter;
use App\Models\LetterRequest;
use App\Models\Period;
use App\Models\StatusHistory;
use App\Models\Unit;
use App\Services\PrivateFileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class LetterRequestController extends Controller
{
    public function __construct(private readonly PrivateFileService $files) {}

    public function store(Request $request): RedirectResponse
    {
        $activePeriod = Period::where('status', 'aktif')->first();
        $role = $request->user()?->activeRole($activePeriod);

        if ($role === 'ketua') {
            abort(403, 'Ketua Himpunan hanya memiliki akses pantau dan tidak dapat mengajukan permintaan surat.');
        }

        $validated = $request->validate([
            'jalur' => ['nullable', 'in:himpunan,kepanitiaan'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'category_id' => ['required', 'exists:categories,id'],
            'period_id' => ['nullable', 'exists:periods,id'],
            'nama_kegiatan' => ['nullable', 'string', 'max:255'],
            'perihal' => ['required', 'string', 'max:255'],
            'tujuan' => ['required', 'string', 'max:255'],
            'waktu_tempat' => ['nullable', 'string', 'max:255'],
            'tenggat' => ['nullable', 'date', 'after_or_equal:today'],
            'isian' => ['nullable', 'string', 'max:2000'],
            'draft_file' => ['nullable', 'file', 'mimes:docx', 'max:10240'],
        ], [
            'tenggat.after_or_equal' => 'Tenggat kebutuhan tidak boleh berada di masa lalu.',
            'draft_file.mimes' => 'Draf Word harus berformat .DOCX.',
            'draft_file.max' => 'Ukuran berkas draf maksimal 10 MB.',
        ]);

        // Resolve unit_id: explicit unit_id -> active assignment unit -> first matching unit by jalur -> first unit
        $unitId = $validated['unit_id'] ?? null;
        if (! $unitId) {
            $userAssignment = $request->user()?->activeAssignment($activePeriod);
            $unitId = $userAssignment?->unit_id;
        }
        if (! $unitId && ! empty($validated['jalur'])) {
            $jenis = $validated['jalur'] === 'kepanitiaan' ? 'kepanitiaan' : 'bidang';
            $unitId = Unit::where('jenis', $jenis)->value('id');
        }
        if (! $unitId) {
            $unitId = Unit::value('id');
        }

        $lampiranPath = null;
        if ($request->hasFile('draft_file')) {
            $periodSeg = $this->files->periodSegment($activePeriod?->nama);
            $kode = Category::whereKey($validated['category_id'])->value('kode') ?? 'UMUM';
            $stored = $this->files->store($request->file('draft_file'), "{$periodSeg}/permintaan-{$kode}");
            $lampiranPath = $stored['path'];
        }

        $isianPayload = [
            'nama_kegiatan' => $validated['nama_kegiatan'] ?? $validated['perihal'],
            'jalur' => $validated['jalur'] ?? 'himpunan',
            'catatan' => $validated['isian'] ?? null,
        ];

        $letterRequest = LetterRequest::create([
            'requester_id' => auth()->id(),
            'unit_id' => $unitId,
            'category_id' => $validated['category_id'],
            'period_id' => $validated['period_id'] ?? $activePeriod?->id,
            'perihal' => $validated['perihal'],
            'tujuan' => $validated['tujuan'],
            'waktu_tempat' => $validated['waktu_tempat'] ?? null,
            'tenggat' => $validated['tenggat'] ?? null,
            'isian' => $isianPayload,
            'lampiran_path' => $lampiranPath,
            'status' => 'diajukan',
        ]);

        $this->files->log('Buat Permintaan Surat', 'letter_requests', $letterRequest->id, [
            'perihal' => $letterRequest->perihal,
            'kode' => $letterRequest->category?->kode,
            'unit' => $letterRequest->unit?->nama,
        ]);

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function updateStatus(LetterRequest $letterRequest, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:diajukan,diterima,dikembalikan,diproses'],
            'catatan_pengembalian' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($validated['status'] === 'dikembalikan' && empty($validated['catatan_pengembalian'])) {
            throw ValidationException::withMessages([
                'catatan_pengembalian' => 'Catatan pengembalian wajib diisi saat mengembalikan permintaan.',
            ]);
        }

        $dari = $letterRequest->status;
        $letterRequest->update([
            'status' => $validated['status'],
            'catatan_pengembalian' => $validated['catatan_pengembalian'] ?? null,
        ]);

        $this->files->log('Ubah Status Permintaan Surat', 'letter_requests', $letterRequest->id, [
            'dari' => $dari,
            'ke' => $letterRequest->status,
            'perihal' => $letterRequest->perihal,
        ]);

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function toLetter(LetterRequest $letterRequest): RedirectResponse
    {
        if (! in_array($letterRequest->status, ['diterima', 'diproses'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Permintaan harus diterima atau diproses sebelum dibuatkan draf surat.',
            ]);
        }

        if (Letter::where('request_id', $letterRequest->id)->exists()) {
            throw ValidationException::withMessages([
                'letter' => 'Draf surat untuk permintaan ini sudah dibuat.',
            ]);
        }

        $isian = is_array($letterRequest->isian) ? $letterRequest->isian : [];
        $namaKegiatan = $isian['nama_kegiatan'] ?? $letterRequest->perihal;
        $jalur = $isian['jalur'] ?? ($letterRequest->unit?->jenis === 'kepanitiaan' ? 'kepanitiaan' : 'himpunan');

        $letter = Letter::create([
            'request_id' => $letterRequest->id,
            'period_id' => $letterRequest->period_id,
            'category_id' => $letterRequest->category_id,
            'creator_id' => auth()->id(),
            'nama_kegiatan' => $namaKegiatan,
            'perihal' => $letterRequest->perihal,
            'penerima' => $letterRequest->tujuan,
            'lampiran' => $letterRequest->waktu_tempat,
            'tanggal' => now()->toDateString(),
            'klasifikasi' => 'umum',
            'lingkup' => $jalur === 'kepanitiaan' ? 'kepanitiaan' : 'himpunan',
            'status' => 'Draf',
        ]);

        StatusHistory::create([
            'letter_id' => $letter->id,
            'user_id' => auth()->id(),
            'dari' => null,
            'ke' => 'Draf',
            'catatan' => 'Draf dibuat dari permintaan surat #'.$letterRequest->id,
            'waktu' => now(),
        ]);

        $this->files->log('Buat Draf Surat', 'letters', $letter->id, [
            'request_id' => $letterRequest->id,
            'perihal' => $letter->perihal,
        ]);

        return redirect()->route('persuratan.index', ['letter' => $letter->id])
            ->with('success', [
                'variant' => 'letter',
                'title' => 'Aksi Persuratan Berhasil',
                'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
            ]);
    }
}
