<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\ArchiveController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\IncomingLetterController;
use App\Http\Controllers\LetterController;
use App\Http\Controllers\LetterRequestController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\StructureController;
use App\Http\Controllers\TemplateController;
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
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/persuratan', [LetterController::class, 'index'])->name('persuratan.index');
    Route::get('/persuratan/folder/{kode}', [LetterController::class, 'folder'])->name('persuratan.folder');
    Route::post('/persuratan/permintaan', [LetterRequestController::class, 'store'])->name('persuratan.requests.store');
    Route::post('/persuratan/letters/{letter}/unggah-final', [LetterController::class, 'uploadFinal'])
        ->name('persuratan.letters.upload-final');

    Route::get('/persuratan/letters/{letter}/unduh-pdf-bernomor', [LetterController::class, 'downloadNumbered'])
        ->name('persuratan.letters.download-numbered');
    Route::get('/persuratan/letters/{letter}/files/{file}/unduh', [LetterController::class, 'downloadFile'])
        ->name('persuratan.letters.files.download');
    Route::get('/persuratan/letters/{letter}/files/{file}/pratinjau', [LetterController::class, 'previewFile'])
        ->name('persuratan.letters.files.preview');
    Route::get('/persuratan/templat/{template}/unduh', [LetterController::class, 'downloadTemplate'])
        ->name('persuratan.templates.download');

    Route::get('/persuratan/buat-surat', [LetterController::class, 'createInvitation'])
        ->name('persuratan.letters.create-invitation');
    Route::post('/persuratan/surat-undangan-otomatis', [LetterController::class, 'storeInvitation'])
        ->name('persuratan.letters.invitation.store');
    Route::get('/persuratan/surat-masuk/{incomingLetter}/kalender.ics', [IncomingLetterController::class, 'calendarIcs'])
        ->name('persuratan.incoming.calendar');
    Route::get('/persuratan/surat-keluar/{letter}/kalender.ics', [LetterController::class, 'calendarIcs'])
        ->name('persuratan.letters.calendar');

    Route::get('/arsip-digital', [ArchiveController::class, 'index'])->name('arsip.index');
    Route::get('/aktivitas', [CalendarController::class, 'index'])->name('aktivitas.index');
    Route::redirect('/kalender', '/aktivitas');
    Route::get('/arsip-digital/folder/{kode}', [ArchiveController::class, 'folder'])->name('arsip.folder');
    Route::post('/arsip-digital', [ArchiveController::class, 'store'])->middleware('admin')->name('arsip.store');
    Route::get('/arsip-digital/{source}/{id}/pratinjau', [ArchiveController::class, 'preview'])
        ->whereIn('source', ['letter', 'incoming-letter', 'document'])
        ->name('arsip.preview');
    Route::get('/arsip-digital/{source}/{id}/unduh', [ArchiveController::class, 'download'])
        ->whereIn('source', ['letter', 'incoming-letter', 'document'])
        ->name('arsip.download');

    Route::get('/struktur-organisasi', [StructureController::class, 'index'])->name('struktur-organisasi.index');

    Route::middleware('admin')->group(function () {
        Route::post('/struktur-organisasi', [StructureController::class, 'store'])->name('struktur-organisasi.store');
        Route::patch('/struktur-organisasi/{member}', [StructureController::class, 'update'])->name('struktur-organisasi.update');
        Route::delete('/struktur-organisasi/{member}', [StructureController::class, 'destroy'])->name('struktur-organisasi.destroy');

        Route::delete('/arsip-digital/{source}/{id}', [ArchiveController::class, 'destroy'])
            ->whereIn('source', ['letter', 'incoming-letter', 'document'])
            ->name('arsip.destroy');
        Route::post('/persuratan/surat-masuk', [IncomingLetterController::class, 'store'])->name('persuratan.incoming.store');
        Route::delete('/persuratan/surat-masuk/{incomingLetter}', [IncomingLetterController::class, 'destroy'])
            ->name('persuratan.incoming.destroy');
        Route::delete('/persuratan/letters/{letter}', [LetterController::class, 'destroy'])
            ->name('persuratan.letters.destroy');
        Route::delete('/persuratan/letters/{letter}/files/{file}', [LetterController::class, 'destroyFile'])
            ->name('persuratan.letters.files.destroy');
        Route::patch('/persuratan/permintaan/{letterRequest}/status', [LetterRequestController::class, 'updateStatus'])
            ->name('persuratan.requests.update-status');
        Route::post('/persuratan/permintaan/{letterRequest}/jadikan-draf', [LetterRequestController::class, 'toLetter'])
            ->name('persuratan.requests.to-letter');
        Route::post('/persuratan/letters/{letter}/terbitkan-nomor', [LetterController::class, 'issueNumber'])
            ->name('persuratan.letters.issue-number');
        Route::post('/persuratan/letters/{letter}/validasi', [LetterController::class, 'validateFinal'])
            ->name('persuratan.letters.validate');
        Route::post('/persuratan/letters/{letter}/minta-revisi', [LetterController::class, 'requestRevision'])
            ->name('persuratan.letters.request-revision');
        Route::post('/persuratan/letters/{letter}/batalkan', [LetterController::class, 'cancel'])
            ->name('persuratan.letters.cancel');
        Route::post('/persuratan/templat', [TemplateController::class, 'store'])
            ->name('persuratan.templates.store');
    });

    Route::middleware('report.access')->group(function () {
        Route::get('/laporan-agenda', [ReportController::class, 'index'])->name('laporan.index');
        Route::get('/laporan-agenda/cetak', [ReportController::class, 'printView'])->name('laporan.print');
        Route::get('/laporan-agenda/export/csv', [ReportController::class, 'exportCsv'])->name('laporan.export.csv');
        Route::get('/laporan-agenda/export/xlsx', [ReportController::class, 'exportXlsx'])->name('laporan.export.xlsx');
    });

    Route::middleware('admin')->group(function () {
        Route::get('/organisasi', [OrganizationController::class, 'index'])->name('organisasi.index');
        Route::redirect('/organisasi-pengaturan', '/organisasi');
        Route::post('/organisasi-pengaturan/members', [OrganizationController::class, 'storeMember'])->name('organisasi.members.store');
        Route::patch('/organisasi-pengaturan/members/{assignment}', [OrganizationController::class, 'updateMember'])->name('organisasi.members.update');
        Route::patch('/organisasi-pengaturan/number-format', [OrganizationController::class, 'updateNumberFormat'])->name('organisasi.format.update');
        Route::post('/organisasi-pengaturan/close-period', [OrganizationController::class, 'closePeriod'])->name('organisasi.period.close');

        Route::get('/template-surat', [OrganizationController::class, 'templatesIndex'])->name('template-surat.index');
        Route::get('/template-surat/{slug}/download', [OrganizationController::class, 'downloadSystemTemplate'])->name('template-surat.download');
        Route::post('/template-surat/{slug}', [OrganizationController::class, 'updateSystemTemplate'])->name('template-surat.update');

        Route::get('/log-aktivitas', [ActivityLogController::class, 'index'])->name('log-aktivitas.index');
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
