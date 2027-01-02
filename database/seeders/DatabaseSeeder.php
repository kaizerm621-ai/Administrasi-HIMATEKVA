<?php

namespace Database\Seeders;

use App\Models\Assignment;
use App\Models\Category;
use App\Models\NumberSequence;
use App\Models\Period;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        if (Period::where('nama', '2026/2027')->exists()) {
            $this->call(PengurusSeeder::class);
            return;
        }

        // 1. Periode aktif 2026/2027
        $period = Period::create([
            'nama' => '2026/2027',
            'mulai' => '2026-07-01',
            'selesai' => '2027-06-30',
            'status' => 'aktif',
        ]);

        // 2. 5 Kategori surat (A - E)
        $categories = [
            ['kode' => 'A', 'nama' => 'Surat Internal'],
            ['kode' => 'B', 'nama' => 'Surat Eksternal'],
            ['kode' => 'C', 'nama' => 'Surat Tugas/Mandat'],
            ['kode' => 'D', 'nama' => 'Surat Sertifikat'],
            ['kode' => 'E', 'nama' => 'Surat Keputusan'],
        ];

        foreach ($categories as $category) {
            Category::create($category);

            // 3. 5 baris number_sequences awal untuk tahun 2026/2027
            NumberSequence::create([
                'tahun' => 2026,
                'kode_jenis' => $category['kode'],
                'urutan_terakhir' => 0,
                'format' => '{urutan}/{kode_jenis}/HIMATEKVA/{bulan}/{tahun}',
            ]);
        }

        // 4. 3 Unit contoh
        $pengurusInti = Unit::create([
            'nama' => 'Pengurus Inti',
            'jenis' => 'bidang',
            'masa_berlaku' => '2026/2027',
        ]);

        $bidangPsdm = Unit::create([
            'nama' => 'Bidang PSDM',
            'jenis' => 'bidang',
            'masa_berlaku' => '2026/2027',
        ]);

        Unit::create([
            'nama' => 'Bidang Kominfo',
            'jenis' => 'bidang',
            'masa_berlaku' => '2026/2027',
        ]);

        // 5. Akun pengguna & assignments pada periode aktif
        $defaultPassword = Hash::make('password123');

        $accounts = [
            [
                'name' => 'Sekretaris Umum HIMATEKVA',
                'email' => 'sekum@himatekva.org',
                'unit_id' => $pengurusInti->id,
                'peran' => 'sekretaris_umum',
                'admin' => true,
            ],
            [
                'name' => 'Admin Administrasi HIMATEKVA',
                'email' => 'admin@himatekva.org',
                'unit_id' => $pengurusInti->id,
                'peran' => 'pengurus',
                'admin' => true,
            ],
            [
                'name' => 'Ketua HIMATEKVA',
                'email' => 'ketua@himatekva.org',
                'unit_id' => $pengurusInti->id,
                'peran' => 'ketua',
                'admin' => false,
            ],
            [
                'name' => 'Ketua Bidang PSDM',
                'email' => 'psdm@himatekva.org',
                'unit_id' => $bidangPsdm->id,
                'peran' => 'bidang',
                'admin' => false,
            ],
            [
                'name' => 'Sekretaris Panitia',
                'email' => 'panitia@himatekva.org',
                'unit_id' => $bidangPsdm->id,
                'peran' => 'sekretaris_panitia',
                'admin' => false,
            ],
            [
                'name' => 'Bendahara HIMATEKVA',
                'email' => 'bendahara@himatekva.org',
                'unit_id' => $pengurusInti->id,
                'peran' => 'bendahara',
                'admin' => false,
            ],
        ];

        foreach ($accounts as $account) {
            $user = User::create([
                'name' => $account['name'],
                'email' => $account['email'],
                'password' => $defaultPassword,
                'status' => 'aktif',
                'email_verified_at' => now(),
            ]);

            Assignment::create([
                'user_id' => $user->id,
                'period_id' => $period->id,
                'unit_id' => $account['unit_id'],
                'peran' => $account['peran'],
                'admin' => $account['admin'],
            ]);
        }

        $this->call(PengurusSeeder::class);
    }
}
