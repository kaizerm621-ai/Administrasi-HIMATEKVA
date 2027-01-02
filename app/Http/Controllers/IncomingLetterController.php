<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\IncomingLetter;
use App\Models\Period;
use App\Services\CalendarIcsService;
use App\Services\PrivateFileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class IncomingLetterController extends Controller
{
    public function __construct(
        private readonly PrivateFileService $files,
        private readonly CalendarIcsService $calendar
    ) {}

    public function store(Request $request): RedirectResponse
    {
        $activePeriod = Period::where('status', 'aktif')->firstOrFail();

        $validated = $request->validate([
            'nomor_asal' => ['required', 'string', 'max:255'],
            'pengirim' => ['required', 'string', 'max:255'],
            'tanggal_terima' => ['required', 'date'],
            'perihal' => ['required', 'string', 'max:255'],
            'event_date' => ['nullable', 'date'],
            'event_time' => ['nullable', 'string', 'max:20'],
            'event_location' => ['nullable', 'string', 'max:255'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'file.required' => 'Pindaian atau PDF surat masuk wajib diunggah.',
            'file.mimes' => 'Format berkas harus PDF, JPG, atau PNG.',
            'file.max' => 'Ukuran berkas maksimal 10 MB.',
        ]);

        $periodSeg = $this->files->periodSegment($activePeriod->nama);
        $stored = $this->files->store($request->file('file'), "{$periodSeg}/surat-masuk");

        $incoming = IncomingLetter::create([
            'period_id' => $activePeriod->id,
            'recorder_id' => $request->user()->id,
            'nomor_asal' => $validated['nomor_asal'],
            'pengirim' => $validated['pengirim'],
            'perihal' => $validated['perihal'],
            'tanggal_terima' => $validated['tanggal_terima'],
            'event_date' => $validated['event_date'] ?? null,
            'event_time' => $validated['event_time'] ?? null,
            'event_location' => $validated['event_location'] ?? null,
            'path' => $stored['path'],
            'hash' => $stored['hash'],
        ]);

        $this->files->log('Catat Surat Masuk', 'incoming_letters', $incoming->id, [
            'nomor_asal' => $incoming->nomor_asal,
            'pengirim' => $incoming->pengirim,
            'perihal' => $incoming->perihal,
        ]);

        ActivityLog::record('create', 'Persuratan', "Mencatat surat masuk {$incoming->nomor_asal} dari {$incoming->pengirim}");

        $webhookUrl = config('services.google_sheets.webhook_url');
        if (! empty($webhookUrl)) {
            $driveFolderId = config('filesystems.disks.google.folderId');
            $linkDrive = $driveFolderId
                ? "https://drive.google.com/drive/folders/{$driveFolderId}"
                : route('arsip.download', ['incoming-letter', $incoming->id]);

            try {
                Http::timeout(5)->post($webhookUrl, [
                    'arah' => 'Masuk',
                    'nomor_surat' => $incoming->nomor_asal,
                    'tanggal_surat' => $incoming->tanggal_terima?->toDateString() ?? $validated['tanggal_terima'],
                    'jenis_surat' => 'Surat Masuk',
                    'kode' => '-',
                    'perihal' => $incoming->perihal,
                    'tujuan' => $incoming->pengirim,
                    'link_drive' => $linkDrive,
                ]);
            } catch (\Throwable $e) {
                Log::warning('Gagal mengirim data Surat Masuk ke Google Sheets webhook.', [
                    'incoming_letter_id' => $incoming->id,
                    'nomor_asal' => $incoming->nomor_asal,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }

    public function destroy(Request $request, IncomingLetter $incomingLetter): RedirectResponse
    {
        $filename = $this->files->displayName($incomingLetter->path);
        $deletedFile = $this->files->delete($incomingLetter->path);

        $this->files->log('Hapus Surat Masuk', 'incoming_letters', $incomingLetter->id, [
            'berkas' => $filename,
            'nomor_asal' => $incomingLetter->nomor_asal,
            'perihal' => $incomingLetter->perihal,
            'pengguna' => $request->user()?->name,
            'file_terhapus' => $deletedFile,
            'waktu' => now()->toISOString(),
        ]);

        $incomingLetter->delete();

        ActivityLog::record('delete', 'Persuratan', "Menghapus surat masuk {$incomingLetter->nomor_asal} ({$incomingLetter->perihal})");

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Surat Masuk Dihapus',
            'message' => 'Surat masuk beserta berkas fisiknya berhasil dihapus.',
        ]);
    }

    public function calendarIcs(Request $request, IncomingLetter $incomingLetter): SymfonyResponse
    {
        abort_unless(
            $request->user()?->canViewIncomingLetters(),
            403,
            'Anda tidak memiliki hak akses untuk mengunduh jadwal surat masuk ini.'
        );
        abort_if($incomingLetter->event_date === null, 404, 'Surat masuk ini tidak memiliki jadwal kegiatan.');

        $description = "Nomor Surat: {$incomingLetter->nomor_asal}\nPengirim: {$incomingLetter->pengirim}";

        return $this->calendar->download(
            'incoming-'.$incomingLetter->id.'@himatekva.unsulbar',
            $incomingLetter->perihal,
            $incomingLetter->event_date,
            $incomingLetter->event_time,
            $incomingLetter->event_location,
            $description,
            'agenda-surat-masuk-'.$incomingLetter->id.'.ics'
        );
    }
}
