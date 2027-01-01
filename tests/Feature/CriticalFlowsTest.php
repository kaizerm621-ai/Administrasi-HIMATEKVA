<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Letter;
use App\Models\LetterRequest;
use App\Models\NumberSequence;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CriticalFlowsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_persuratan_end_to_end_and_arsip_digital_audit_logs(): void
    {
        Storage::fake('local');

        $bidangUser = User::where('email', 'psdm@himatekva.org')->firstOrFail();
        $sekumUser = User::where('email', 'sekum@himatekva.org')->firstOrFail();
        $categoryA = Category::where('kode', 'A')->firstOrFail();

        // 1. Bidang mengajukan permintaan surat dengan lampiran .docx
        $draftDocx = UploadedFile::fake()->create(
            'draf.docx',
            120,
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );

        $this->actingAs($bidangUser)
            ->post(route('persuratan.requests.store'), [
                'jalur' => 'himpunan',
                'category_id' => $categoryA->id,
                'nama_kegiatan' => 'Rapat Koordinasi PSDM',
                'perihal' => 'Undangan Rapat Koordinasi PSDM',
                'tujuan' => 'Seluruh Pengurus Bidang PSDM',
                'tenggat' => now()->addDays(3)->toDateString(),
                'draft_file' => $draftDocx,
            ])
            ->assertRedirect();

        $letterRequest = LetterRequest::latest('id')->firstOrFail();
        $this->assertSame('Undangan Rapat Koordinasi PSDM', $letterRequest->perihal);
        $this->assertNotNull($letterRequest->lampiran_path);
        Storage::disk('local')->assertExists($letterRequest->lampiran_path);

        // 2. Sekum menerima permintaan -> jadikan draf -> terbitkan nomor
        $this->actingAs($sekumUser)
            ->patch(route('persuratan.requests.update-status', $letterRequest), [
                'status' => 'diterima',
            ])
            ->assertRedirect();

        $this->actingAs($sekumUser)
            ->post(route('persuratan.requests.to-letter', $letterRequest))
            ->assertRedirect();

        $letter = Letter::where('request_id', $letterRequest->id)->firstOrFail();

        $this->actingAs($sekumUser)
            ->post(route('persuratan.letters.issue-number', $letter))
            ->assertRedirect();

        $letter->refresh();
        $sequence = NumberSequence::where('tahun', $letter->tanggal->year)
            ->where('kode_jenis', 'A')
            ->firstOrFail();

        $this->assertSame('Bernomor', $letter->status);
        $this->assertSame(1, $letter->urutan);
        $this->assertNotNull($letter->nomor);
        $this->assertSame(1, $sequence->urutan_terakhir);

        // 3. Unggah berkas final .pdf -> status otomatis berubah menjadi Diarsipkan
        $finalPdf = UploadedFile::fake()->create('final.pdf', 250, 'application/pdf');

        $this->actingAs($sekumUser)
            ->post(route('persuratan.letters.upload-final', $letter), [
                'berkas' => $finalPdf,
                'konfirmasi' => '1',
            ])
            ->assertRedirect();

        $letter->refresh();
        $this->assertSame('Diarsipkan', $letter->status);

        // Muncul di Arsip Digital
        $this->actingAs($sekumUser)
            ->get(route('arsip.index', ['tab' => 'surat_keluar']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('ArsipDigital/Index')
                ->has('items', 1)
                ->where('items.0.nomor', $letter->nomor)
                ->where('items.0.status', 'Diarsipkan')
            );

        // 4. Akses Pratinjau & Unduh -> HTTP 200 & tercatat di audit_logs
        $this->actingAs($sekumUser)
            ->get(route('arsip.preview', ['letter', $letter->id]))
            ->assertOk();

        $this->actingAs($sekumUser)
            ->get(route('arsip.download', ['letter', $letter->id]))
            ->assertOk();

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $sekumUser->id,
            'aksi' => 'Pratinjau Berkas Privat',
            'objek' => 'letters',
            'objek_id' => $letter->id,
        ]);

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $sekumUser->id,
            'aksi' => 'Unduh Berkas Privat',
            'objek' => 'letters',
            'objek_id' => $letter->id,
        ]);
    }

    public function test_laporan_agenda_filters_and_csv_xlsx_exports(): void
    {
        $sekumUser = User::where('email', 'sekum@himatekva.org')->firstOrFail();
        $categoryA = Category::where('kode', 'A')->firstOrFail();
        $categoryB = Category::where('kode', 'B')->firstOrFail();
        $periodId = \App\Models\Period::where('status', 'aktif')->value('id');

        Letter::create([
            'period_id' => $periodId,
            'category_id' => $categoryA->id,
            'creator_id' => $sekumUser->id,
            'urutan' => 1,
            'nomor' => 'A.001/RAKER/HIMATEKVA/I/2026',
            'nama_kegiatan' => 'Raker 2026',
            'perihal' => 'Undangan Raker',
            'penerima' => 'Pengurus',
            'tanggal' => '2026-07-10',
            'klasifikasi' => 'umum',
            'lingkup' => 'himpunan',
            'status' => 'Diarsipkan',
        ]);

        Letter::create([
            'period_id' => $periodId,
            'category_id' => $categoryB->id,
            'creator_id' => $sekumUser->id,
            'urutan' => 1,
            'nomor' => 'B.001/SEMINAR/HIMATEKVA/I/2026',
            'nama_kegiatan' => 'Seminar Nasional',
            'perihal' => 'Permohonan Pemateri (Batal)',
            'penerima' => 'Dekan',
            'tanggal' => '2026-07-12',
            'klasifikasi' => 'umum',
            'lingkup' => 'kepanitiaan',
            'status' => 'Dibatalkan',
        ]);

        // Filter Kode A
        $this->actingAs($sekumUser)
            ->get(route('laporan.index', ['tahun' => '2026', 'kode' => 'A']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('LaporanAgenda/Index')
                ->has('letters.data', 1)
                ->where('letters.data.0.kode', 'A')
            );

        // Filter Status Dibatalkan
        $this->actingAs($sekumUser)
            ->get(route('laporan.index', ['tahun' => '2026', 'status' => 'Dibatalkan']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('LaporanAgenda/Index')
                ->has('letters.data', 1)
                ->where('letters.data.0.status', 'Dibatalkan')
            );

        // Ekspor CSV & XLSX
        $csvResponse = $this->actingAs($sekumUser)
            ->get(route('laporan.export.csv', ['tahun' => '2026']));
        $csvResponse->assertOk();
        $this->assertStringContainsString(
            'attachment',
            (string) $csvResponse->headers->get('Content-Disposition')
        );

        $xlsxResponse = $this->actingAs($sekumUser)
            ->get(route('laporan.export.xlsx', ['tahun' => '2026']));
        $xlsxResponse->assertOk();
        $this->assertStringContainsString(
            'attachment',
            (string) $xlsxResponse->headers->get('Content-Disposition')
        );
    }

    public function test_rbac_organisasi_allows_admin_and_forbids_non_admin(): void
    {
        $sekum = User::where('email', 'sekum@himatekva.org')->firstOrFail();
        $admin = User::where('email', 'admin@himatekva.org')->firstOrFail();
        $ketua = User::where('email', 'ketua@himatekva.org')->firstOrFail();
        $psdm = User::where('email', 'psdm@himatekva.org')->firstOrFail();
        $panitia = User::where('email', 'panitia@himatekva.org')->firstOrFail();
        $bendahara = User::where('email', 'bendahara@himatekva.org')->firstOrFail();

        // Admin & Sekum diizinkan
        $this->actingAs($sekum)->get('/organisasi')->assertRedirect('/organisasi-pengaturan');
        $this->actingAs($sekum)->get('/organisasi-pengaturan')->assertOk();
        $this->actingAs($admin)->get('/organisasi')->assertRedirect('/organisasi-pengaturan');
        $this->actingAs($admin)->get('/organisasi-pengaturan')->assertOk();

        // Non-admin ditolak HTTP 403 Forbidden
        foreach ([$ketua, $psdm, $panitia, $bendahara] as $nonAdmin) {
            $this->actingAs($nonAdmin)->get('/organisasi')->assertForbidden();
            $this->actingAs($nonAdmin)->get('/organisasi-pengaturan')->assertForbidden();
        }
    }
}
