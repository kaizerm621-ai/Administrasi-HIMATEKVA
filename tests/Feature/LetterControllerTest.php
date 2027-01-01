<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Letter;
use App\Models\LetterFile;
use App\Models\NumberSequence;
use App\Models\Period;
use App\Models\StatusHistory;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LetterControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_persuratan_page_renders_empty_state_from_database(): void
    {
        $user = User::factory()->create([
            'status' => 'aktif',
            'email_verified_at' => now(),
        ]);

        $this->actingAs($user)
            ->get(route('persuratan.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Persuratan/Index')
                ->has('letters', 0)
                ->has('letterRequests', 0)
                ->has('incomingLetters', 0)
                ->has('templates', 0)
                ->where('canManage', false));
    }

    public function test_secretary_issues_number_atomically_and_records_history_and_audit(): void
    {
        $this->seed(DatabaseSeeder::class);
        $secretary = User::where('email', 'sekum@himatekva.org')->firstOrFail();

        $letter = Letter::create([
            'period_id' => Period::where('status', 'aktif')->firstOrFail()->id,
            'category_id' => Category::where('kode', 'A')->firstOrFail()->id,
            'creator_id' => $secretary->id,
            'nama_kegiatan' => 'Rapat Koordinasi',
            'perihal' => 'Undangan Rapat Koordinasi',
            'penerima' => 'Pengurus HIMATEKVA',
            'tanggal' => '2026-01-15',
            'klasifikasi' => 'umum',
            'lingkup' => 'himpunan',
            'status' => 'Diajukan',
        ]);

        $this->actingAs($secretary)
            ->post(route('persuratan.letters.issue-number', $letter))
            ->assertRedirect()
            ->assertSessionHas('success.variant', 'letter')
            ->assertSessionHas('success.title', 'Aksi Persuratan Berhasil')
            ->assertSessionHas('success.message', 'Aksi berhasil disimpan & dicatat di riwayat surat.');

        $letter->refresh();
        $sequence = NumberSequence::where('tahun', 2026)->where('kode_jenis', 'A')->firstOrFail();

        $this->assertSame('001/A/HIMATEKVA/01/2026', $letter->nomor);
        $this->assertSame(1, $letter->urutan);
        $this->assertSame('Bernomor', $letter->status);
        $this->assertSame(1, $sequence->urutan_terakhir);
        $this->assertSame($sequence->id, $letter->sequence_id);

        $this->assertTrue(StatusHistory::where('letter_id', $letter->id)
            ->where('ke', 'Bernomor')
            ->where('dari', 'Diajukan')
            ->exists());

        $this->assertTrue(AuditLog::where('aksi', 'Setujui & Terbitkan Nomor')
            ->where('objek', 'letters')
            ->where('objek_id', $letter->id)
            ->where('detail->nomor', '001/A/HIMATEKVA/01/2026')
            ->exists());

        $this->actingAs($secretary)
            ->from(route('persuratan.index'))
            ->post(route('persuratan.letters.issue-number', $letter))
            ->assertSessionHasErrors('letter');

        $this->assertSame(1, $sequence->fresh()->urutan_terakhir);
    }

    public function test_non_admin_is_forbidden_from_issuing_a_number(): void
    {
        $this->seed(DatabaseSeeder::class);
        $ketua = User::where('email', 'ketua@himatekva.org')->firstOrFail();
        $sekretaris = User::where('email', 'sekum@himatekva.org')->firstOrFail();

        $letter = Letter::create([
            'period_id' => Period::where('status', 'aktif')->firstOrFail()->id,
            'category_id' => Category::where('kode', 'B')->firstOrFail()->id,
            'creator_id' => $sekretaris->id,
            'nama_kegiatan' => 'Kegiatan Eksternal',
            'perihal' => 'Surat Undangan Eksternal',
            'penerima' => 'Dinas Pendidikan',
            'tanggal' => '2026-02-01',
            'klasifikasi' => 'umum',
            'lingkup' => 'himpunan',
            'status' => 'Diajukan',
        ]);

        $this->actingAs($ketua)
            ->post(route('persuratan.letters.issue-number', $letter))
            ->assertForbidden();

        $this->assertNull($letter->fresh()->nomor);
    }

    public function test_preview_and_download_of_private_letter_file_log_audit(): void
    {
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
        $secretary = User::where('email', 'sekum@himatekva.org')->firstOrFail();

        $letter = Letter::create([
            'period_id' => Period::where('status', 'aktif')->firstOrFail()->id,
            'category_id' => Category::where('kode', 'C')->firstOrFail()->id,
            'creator_id' => $secretary->id,
            'nomor' => '001/C/HIMATEKVA/01/2026',
            'urutan' => 1,
            'nama_kegiatan' => 'Penugasan',
            'perihal' => 'Surat Tugas',
            'penerima' => 'Panitia',
            'tanggal' => '2026-01-10',
            'klasifikasi' => 'umum',
            'lingkup' => 'kepanitiaan',
            'status' => 'Bernomor',
        ]);

        $path = Storage::disk('local')->putFileAs('letter-files/2026/C', UploadedFile::fake()->create('final.pdf', 8, 'application/pdf'), 'final.pdf');
        $file = LetterFile::create([
            'letter_id' => $letter->id,
            'jenis' => 'final',
            'versi' => 1,
            'path' => $path,
            'hash' => hash_file('sha256', Storage::disk('local')->path($path)),
            'ukuran' => Storage::disk('local')->size($path),
            'nama_asli' => 'final.pdf',
        ]);

        $this->actingAs($secretary)
            ->get(route('persuratan.letters.files.preview', [$letter, $file]))
            ->assertOk()
            ->assertHeader('Content-Disposition', 'inline; filename="final.pdf"');

        $this->actingAs($secretary)
            ->get(route('persuratan.letters.download-numbered', $letter))
            ->assertOk()
            ->assertHeader('Content-Disposition', 'attachment; filename="001-C-HIMATEKVA-01-2026 - final.pdf"');

        $this->assertSame(1, AuditLog::where('aksi', 'Pratinjau Berkas Privat')->where('objek_id', $file->id)->count());
        $this->assertSame(1, AuditLog::where('aksi', 'Unduh PDF Bernomor')->where('objek_id', $letter->id)->count());
    }
}
