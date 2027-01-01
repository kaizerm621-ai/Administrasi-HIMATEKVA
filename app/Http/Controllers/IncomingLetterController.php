<?php

namespace App\Http\Controllers;

use App\Models\IncomingLetter;
use App\Models\Period;
use App\Services\PrivateFileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class IncomingLetterController extends Controller
{
    public function __construct(private readonly PrivateFileService $files) {}

    public function store(Request $request): RedirectResponse
    {
        $activePeriod = Period::where('status', 'aktif')->firstOrFail();

        $validated = $request->validate([
            'nomor_asal' => ['required', 'string', 'max:255'],
            'pengirim' => ['required', 'string', 'max:255'],
            'tanggal_terima' => ['required', 'date'],
            'perihal' => ['required', 'string', 'max:255'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:10240'],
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
            'path' => $stored['path'],
            'hash' => $stored['hash'],
        ]);

        $this->files->log('Catat Surat Masuk', 'incoming_letters', $incoming->id, [
            'nomor_asal' => $incoming->nomor_asal,
            'pengirim' => $incoming->pengirim,
            'perihal' => $incoming->perihal,
        ]);

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Aksi berhasil disimpan & dicatat di riwayat surat.',
        ]);
    }
}
