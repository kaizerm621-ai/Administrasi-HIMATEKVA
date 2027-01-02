<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Period;
use Illuminate\Contracts\Filesystem\Filesystem as FilesystemContract;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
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
        $cleanExt = preg_replace('/[^a-zA-Z0-9]/', '', strtolower($extension)) ?: 'bin';
        $baseName = pathinfo($originalName, PATHINFO_FILENAME);
        $slug = substr(Str::slug($baseName) ?: 'berkas', 0, 80);
        $safeName = date('Ymd').'_'.$slug.'_'.bin2hex(random_bytes(3)).'.'.$cleanExt;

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
     * Simpan konten mentah (misalnya PDF hasil render DomPDF) ke disk arsip terkonfigurasi.
     *
     * @return array{path: string, hash: string, ukuran: int, nama_asli: string}
     */
    public function storeContent(string $content, string $directory, string $originalName): array
    {
        $extension = pathinfo($originalName, PATHINFO_EXTENSION) ?: 'pdf';
        $cleanExt = preg_replace('/[^a-zA-Z0-9]/', '', strtolower($extension)) ?: 'pdf';
        $baseName = pathinfo($originalName, PATHINFO_FILENAME);
        $slug = substr(Str::slug($baseName) ?: 'berkas', 0, 80);
        $safeName = date('Ymd').'_'.$slug.'_'.bin2hex(random_bytes(3)).'.'.$cleanExt;

        $directory = trim($directory, '/');
        if ($directory !== '') {
            try {
                $this->disk()->makeDirectory($directory);
            } catch (\Throwable) {
                // Abaikan jika adapter (mis. Google Drive) tidak memerlukan pembuatan direktori eksplisit
            }
        }
        $path = ($directory !== '' ? $directory.'/' : '').$safeName;

        $this->disk()->put($path, $content);

        return [
            'path' => $path,
            'hash' => hash('sha256', $content),
            'ukuran' => strlen($content),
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

        $ext = strtolower(pathinfo((string) $path, PATHINFO_EXTENSION) ?: pathinfo($nama, PATHINFO_EXTENSION));
        $mime = $this->mimeForExtension($ext) ?? ($disk->mimeType($path) ?: 'application/octet-stream');
        $filename = $this->ensureExtension($this->safeFilename($nama), $ext);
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

    private function mimeForExtension(string $ext): ?string
    {
        return match ($ext) {
            'pdf' => 'application/pdf',
            'jpg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'webp' => 'image/webp',
            'gif' => 'image/gif',
            'svg' => 'image/svg+xml',
            'txt' => 'text/plain; charset=UTF-8',
            'csv' => 'text/csv; charset=UTF-8',
            'json' => 'application/json; charset=UTF-8',
            'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'doc' => 'application/msword',
            'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'xls' => 'application/vnd.ms-excel',
            'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'ppt' => 'application/vnd.ms-powerpoint',
            'zip' => 'application/zip',
            'rar' => 'application/vnd.rar',
            default => null,
        };
    }

    /**
     * Hapus berkas fisik pada disk arsip terkonfigurasi (local / google).
     */
    public function delete(?string $path): bool
    {
        if (! $path) {
            return false;
        }

        $disk = $this->disk();
        if (! $disk->exists($path)) {
            return false;
        }

        return (bool) $disk->delete($path);
    }

    public function displayName(?string $path, ?string $namaAsli = null): string
    {
        $base = $namaAsli ?: basename($path ?? 'berkas');
        $ext = strtolower(pathinfo((string) $path, PATHINFO_EXTENSION));

        return $this->ensureExtension($base, $ext);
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

    private function ensureExtension(string $filename, string $ext): string
    {
        $cleanExt = preg_replace('/[^a-z0-9]/', '', strtolower($ext));
        if ($cleanExt === '') {
            return $filename;
        }

        $currentExt = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
        if ($currentExt === $cleanExt) {
            return $filename;
        }

        $trimmed = rtrim($filename, '. ');

        return ($trimmed !== '' ? $trimmed : 'berkas').'.'.$cleanExt;
    }

    private function safeFilename(string $name): string
    {
        $clean = str_replace(['/', '\\'], '-', str_replace(['"', "\r", "\n"], '', $name));

        return trim($clean) !== '' ? trim($clean) : 'berkas';
    }
}
