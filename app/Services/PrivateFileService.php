<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Period;
use Illuminate\Contracts\Filesystem\Filesystem as FilesystemContract;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class PrivateFileService
{
    public function diskName(): string
    {
        return (string) config('filesystems.archive_disk', 'local');
    }

    public function disk(): FilesystemContract
    {
        return Storage::disk($this->diskName());
    }

    /**
     * Catat setiap akses (pratinjau / unduh / unggah) ke audit_logs.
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
     * Simpan berkas privat pada disk arsip terkonfigurasi (local / google).
     *
     * @return array{path: string, hash: string, ukuran: int, nama_asli: string}
     */
    public function store(UploadedFile $file, string $directory): array
    {
        $originalName = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'bin';
        $safeName = date('Ymd_His').'_'.bin2hex(random_bytes(6)).'.'.preg_replace('/[^a-zA-Z0-9]/', '', strtolower($extension));

        $realPath = $file->getRealPath();
        $hash = $realPath ? (hash_file('sha256', $realPath) ?: sha1($originalName.$safeName)) : sha1($originalName.$safeName);
        $size = (int) ($file->getSize() ?: ($realPath ? filesize($realPath) : 0));

        $path = $this->disk()->putFileAs($directory, $file, $safeName);

        return [
            'path' => (string) $path,
            'hash' => $hash,
            'ukuran' => $size,
            'nama_asli' => $originalName,
        ];
    }

    /**
     * Sajikan berkas privat secara streaming (inline pratinjau atau attachment unduh).
     */
    public function serve(?string $path, string $nama, string $disposition = 'attachment'): Response
    {
        $disk = $this->disk();

        abort_if(! $path || ! $disk->exists($path), 404, 'Berkas fisik tidak ditemukan pada penyimpanan privat.');

        $mime = $disk->mimeType($path) ?: 'application/octet-stream';
        $filename = $this->safeFilename($nama);
        $stream = $disk->readStream($path);

        abort_if(! is_resource($stream), 404, 'Berkas tidak dapat dibaca dari penyimpanan.');

        return response()->stream(function () use ($stream): void {
            fpassthru($stream);
            if (is_resource($stream)) {
                fclose($stream);
            }
        }, 200, [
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
        $disk = $this->disk();

        if (! $path || ! $disk->exists($path)) {
            return null;
        }

        return (int) $disk->size($path);
    }

    public function exists(?string $path): bool
    {
        return (bool) $path && $this->disk()->exists($path);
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
