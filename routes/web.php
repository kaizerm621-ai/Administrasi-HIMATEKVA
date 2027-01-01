<?php

use App\Http\Controllers\ProfileController;
use App\Models\Category;
use App\Models\NumberSequence;
use App\Models\Period;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        $activePeriod = Period::where('status', 'aktif')->first();
        $targetYear = $activePeriod?->mulai?->year ?? now()->year;

        $sequences = NumberSequence::where('tahun', $targetYear)
            ->get()
            ->keyBy('kode_jenis');

        $letterSequences = Category::orderBy('kode')
            ->get()
            ->map(function (Category $category) use ($sequences, $targetYear) {
                $seq = $sequences->get($category->kode);

                return [
                    'kode' => $category->kode,
                    'nama' => $category->nama,
                    'tahun' => $seq?->tahun ?? $targetYear,
                    'urutan_terakhir' => $seq?->urutan_terakhir ?? 0,
                    'format' => $seq?->format ?? '{urutan}/{kode_jenis}/HIMATEKVA/{bulan}/{tahun}',
                ];
            });

        return Inertia::render('Dashboard', [
            'letterSequences' => $letterSequences,
        ]);
    })->name('dashboard');

    Route::get('/persuratan', fn () => Inertia::render('ModulePlaceholder', [
        'title' => 'Persuratan',
        'description' => 'Pengajuan surat, penyusunan draf, penomoran otomatis, dan riwayat status surat keluar.',
    ]))->name('persuratan.index');

    Route::get('/arsip-digital', fn () => Inertia::render('ModulePlaceholder', [
        'title' => 'Arsip Digital',
        'description' => 'Repositori dokumen LPJ, Proposal, Notulensi, dan pencatatan surat masuk HIMATEKVA.',
    ]))->name('arsip.index');

    Route::get('/laporan-agenda', fn () => Inertia::render('ModulePlaceholder', [
        'title' => 'Laporan Agenda',
        'description' => 'Rekapitulasi agenda surat masuk, surat keluar, dan statistik administrasi per periode.',
    ]))->name('laporan.index');

    Route::middleware('admin')->group(function () {
        Route::get('/organisasi-pengaturan', fn () => Inertia::render('ModulePlaceholder', [
            'title' => 'Organisasi & Pengaturan',
            'description' => 'Pengelolaan periode kepengurusan, unit/bidang, penugasan peran, template surat, dan log audit.',
        ]))->name('organisasi.index');
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
