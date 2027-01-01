<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Period;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class PrivateFileService
{
    /**
     * Catat setiap akses ( pratinjau / unduh / unggah ) keaudit_logs.
     */
    public function log(string $aksi, string $objek, ?int $objekId = null, array $detail = []): AuditLog
    {
        return AuditLog::create([
            'user_id' => auth()->id(),
            'aksi' => $aksi,
            'objek' => $objek,
            'objek_id' => $objekId,
            'detail' => $detail,
            'waktu' => now(),
        ]);
    }

    /**
     * Simpan berkas privat pada disk lokal (storage/app/private).
     *
     * @return array{path: string, hash: string, ukuran: int, nama_asli: string}
     */
    public function store(UploadedFile $file, string $directory): array
    {
        $originalName = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'bin';
        $safeName = date('Ymd_His').'_'.bin2hex(random_bytes(6)).'.'.preg_replace('/[^a-zA-Z0-9]/', '', strtolower($extension));

        $path = $file->storeAs($directory, $safeName, 'local');
        $fullPath = Storage::disk('local')->path($path);

        return [
            'path' => $path,
            'hash' => hash_file('sha256', $fullPath) ?: sha1($originalName.$safeName),
            'ukuran' => (int) filesize($fullPath),
            'nama_asli' => $originalName,
        ];
    }

    /**
     * Sajikan berkas privat secara inline (pratinjau) atau attachment (unduh).
     */
    public function serve(?string $path, string $nama, string $disposition = 'attachment'): Response
    {
        abort_if(! $path || ! Storage::disk('local')->exists($path), 404, 'Berkas fisik tidak ditemukan pada penyimpanan privat.');

        $fullPath = Storage::disk('local')->path($path);
        $mime = Storage::disk('local')->mimeType($path) ?: 'application/octet-stream';
        $filename = $this->safeFilename($nama);

        return response()->file($fullPath, [
            'Content-Type' => $mime,
            'Content-Disposition' => $disposition.'; filename="'.$filename.'"',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function displayName(?string $path, ?string $namaAsli = null): string
    {
        return $namaAsli ?: basename($path ?? 'berkas');
    }

    public function size(?string $path): ?int
    {
        if (! $path || ! Storage::disk('local')->exists($path)) {
            return null;
        }

        return (int) Storage::disk('local')->size($path);
    }

    public function exists(?string $path): bool
    {
        return (bool) $path && Storage::disk('local')->exists($path);
    }

    public function periodSegment(?string $periodName = null): string
    {
        $name = $periodName ?: (Period::where('status', 'aktif')->value('nama') ?? (string) now()->year);
        $clean = preg_replace('/[^a-zA-Z0-9_-]/', '_', $name);

        return trim((string) $clean, '_') ?: (string) now()->year;
    }

    public function canAccessClassification(?string $klasifikasi, ?int $ownerId = null, ?int $unitId = null): bool
    {
        $user = auth()->user();

        if (! $user || $user->status !== 'aktif') {
            return false;
        }

        if ($user->isActiveAdmin() || $user->activeRole() === 'ketua') {
            return true;
        }

        if ($ownerId !== null && $user->id === $ownerId) {
            return true;
        }

        $assignment = $user->activeAssignment();
        $peran = $assignment?->peran;

        return match ($klasifikasi ?? 'umum') {
            'umum' => true,
            'unit' => $peran === 'ketua' || ($assignment !== null && ($unitId === null || $assignment->unit_id === $unitId)),
            'keuangan' => in_array($peran, ['bendahara', 'ketua'], true),
            'terbatas' => $peran === 'ketua',
            default => false,
        };
    }

    private function safeFilename(string $name): string
    {
        $clean = str_replace(['/', '\\'], '-', str_replace(['"', "\r", "\n"], '', $name));

        return trim($clean) !== '' ? trim($clean) : 'berkas';
    }
}
