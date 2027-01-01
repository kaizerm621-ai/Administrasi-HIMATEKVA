<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Document;
use App\Models\IncomingLetter;
use App\Models\Period;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ArchiveControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_arsip_page_renders_zero_kpis_and_empty_items_from_database(): void
    {
        $user = User::factory()->create([
            'status' => 'aktif',
            'email_verified_at' => now(),
        ]);

        $this->actingAs($user)
            ->get(route('arsip.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('ArsipDigital/Index')
                ->has('items', 0)
                ->where('kpis.total', 0)
                ->where('kpis.periode_aktif', 0)
                ->where('kpis.periode_tutup_lama', 0)
                ->where('groupCounts.semua', 0));
    }

    public function test_uploading_private_document_creates_record_and_audit_log(): void
    {
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
        $user = User::where('email', 'admin@himatekva.org')->firstOrFail();
        $period = Period::where('status', 'aktif')->firstOrFail();

        $this->actingAs($user)
            ->post(route('arsip.store'), [
                'period_id' => $period->id,
                'jenis_dokumen' => 'LPJ',
                'judul' => 'LPJ Seminar Nasional',
                'nomor_asli' => 'LPJ/001/2026',
                'klasifikasi' => 'terbatas',
                'berkas' => UploadedFile::fake()->create('lpj.pdf', 12, 'application/pdf'),
            ])
            ->assertRedirect()
            ->assertSessionHas('success.variant', 'archive')
            ->assertSessionHas('success.title', 'Dokumen berhasil diarsipkan')
            ->assertSessionHas('success.message', 'Tersimpan di Arsip Digital & tercatat di Log Audit');

        $document = Document::where('judul', 'LPJ Seminar Nasional')->firstOrFail();
        $this->assertSame('terbatas', $document->klasifikasi);
        $this->assertSame($user->id, $document->uploader_id);
        $this->assertTrue(Storage::disk('local')->exists($document->path));
        $this->assertTrue(AuditLog::where('aksi', 'Unggah Dokumen Arsip')
            ->where('objek', 'documents')
            ->where('objek_id', $document->id)
            ->exists());
    }

    public function test_structured_flash_is_shared_to_inertia_props(): void
    {
        $user = User::factory()->create([
            'status' => 'aktif',
            'email_verified_at' => now(),
        ]);

        $this->actingAs($user)
            ->withSession([
                'success' => [
                    'variant' => 'archive',
                    'title' => 'Dokumen berhasil diarsipkan',
                    'message' => 'Tersimpan di Arsip Digital & tercatat di Log Audit',
                ],
            ])
            ->get(route('arsip.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('ArsipDigital/Index')
                ->where('flash.success.variant', 'archive')
                ->where('flash.success.title', 'Dokumen berhasil diarsipkan')
                ->where('flash.success.message', 'Tersimpan di Arsip Digital & tercatat di Log Audit')
                ->where('flash.error', null));
    }

    public function test_legacy_string_flash_is_normalized_to_message(): void
    {
        $user = User::factory()->create([
            'status' => 'aktif',
            'email_verified_at' => now(),
        ]);

        $this->actingAs($user)
            ->withSession(['success' => 'Pesan lama berupa teks.'])
            ->get(route('arsip.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('flash.success.variant', 'success')
                ->where('flash.success.message', 'Pesan lama berupa teks.')
                ->where('flash.success.title', null));
    }

    public function test_private_document_and_incoming_letter_access_is_audit_logged(): void
    {
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
        $user = User::where('email', 'sekum@himatekva.org')->firstOrFail();
        $period = Period::where('status', 'aktif')->firstOrFail();

        $documentPath = Storage::disk('local')->putFileAs('documents/2026/LPJ', UploadedFile::fake()->create('dokumen.pdf', 6, 'application/pdf'), 'dokumen.pdf');
        $document = Document::create([
            'period_id' => $period->id,
            'uploader_id' => $user->id,
            'jenis_dokumen' => 'LPJ',
            'judul' => 'Dokumen Privat',
            'klasifikasi' => 'terbatas',
            'path' => $documentPath,
            'hash' => hash_file('sha256', Storage::disk('local')->path($documentPath)),
        ]);

        $incomingPath = Storage::disk('local')->putFileAs('incoming-letters/2026', UploadedFile::fake()->create('masuk.pdf', 6, 'application/pdf'), 'masuk.pdf');
        $incoming = IncomingLetter::create([
            'period_id' => $period->id,
            'recorder_id' => $user->id,
            'nomor_asal' => '123/DISKOM/2026',
            'pengirim' => 'Dinas Kominfo',
            'perihal' => 'Undangan Koordinasi',
            'tanggal_terima' => '2026-01-20',
            'path' => $incomingPath,
            'hash' => hash_file('sha256', Storage::disk('local')->path($incomingPath)),
        ]);

        $this->actingAs($user)
            ->get(route('arsip.preview', ['document', $document->id]))
            ->assertOk()
            ->assertHeader('Content-Disposition', 'inline; filename="Dokumen Privat"');

        $this->actingAs($user)
            ->get(route('arsip.download', ['incoming-letter', $incoming->id]))
            ->assertOk();

        $this->assertTrue(AuditLog::where('aksi', 'Pratinjau Berkas Privat')
            ->where('objek', 'documents')
            ->where('objek_id', $document->id)
            ->exists());

        $this->assertTrue(AuditLog::where('aksi', 'Unduh Berkas Privat')
            ->where('objek', 'incoming_letters')
            ->where('objek_id', $incoming->id)
            ->exists());

        $this->actingAs($user)
            ->get(route('arsip.index', ['tab' => 'dokumen_organisasi', 'klasifikasi' => 'terbatas']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('ArsipDigital/Index')
                ->has('items', 1)
                ->where('kpis.total', 2)
                ->where('groupCounts.surat_masuk', 1)
                ->where('groupCounts.dokumen_organisasi', 1));
    }
}
