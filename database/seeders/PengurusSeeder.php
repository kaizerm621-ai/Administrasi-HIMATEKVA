<?php

namespace Database\Seeders;

use App\Models\OrganizationStructure;
use App\Models\Period;
use Illuminate\Database\Seeder;

class PengurusSeeder extends Seeder
{
    public function run(): void
    {
        $period = Period::where('nama', '2026/2027')->first()
            ?? Period::where('status', 'aktif')->first()
            ?? Period::create([
                'nama' => '2026/2027',
                'mulai' => '2026-10-09',
                'selesai' => '2027-12-31',
                'status' => 'aktif',
            ]);

        OrganizationStructure::where('period_id', $period->id)->delete();

        $rows = [];
        $order = 1;

        $push = function (string $kategori, string $divisi, string $jabatan, string $nama) use (&$rows, &$order, $period): void {
            $rows[] = [
                'period_id' => $period->id,
                'kategori' => $kategori,
                'divisi' => $divisi,
                'jabatan' => $jabatan,
                'nama' => $nama,
                'urutan' => $order++,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        };

        // 1. Pimpinan & Pembina
        $push('Pembina', 'Pimpinan & Pembina', 'Penanggung Jawab (Dekan FKIP)', 'Dr. Kartika Hajati, M.Pd.');
        $push('Pembina', 'Pimpinan & Pembina', 'Pengarah (WD I)', 'Dr. Nur Aisyah Humairah, S.Si., M.Pd.');
        $push('Pembina', 'Pimpinan & Pembina', 'Pengarah (WD II)', 'Amran Yahya, S.Pd., M.Pd.');
        $push('Pembina', 'Pimpinan & Pembina', 'Pengarah (WD III)', 'Amrang, S.Pd., M.Pd.');
        $push('Pembina', 'Pimpinan & Pembina', 'Pengarah (Kabag Umum)', 'Irfan, S.Pd., M.Pd.');
        $push('Pembina', 'Pimpinan & Pembina', 'Pembina', 'Laode Muh Zul Fardin Syah, S.Pd., M.Pd.');

        // 2. BPH Inti
        $push('BPH', 'BPH Inti', 'Ketua Umum', 'Aksanuddin');
        $push('BPH', 'BPH Inti', 'Wakil Ketua', 'Muhammad Laihim Insan');
        $push('BPH', 'BPH Inti', 'Sekretaris', 'Agussalim');
        $push('BPH', 'BPH Inti', 'Bendahara', 'Farhiah Nailul Authar');

        // 3. 7 Bidang (Koordinator & Anggota)
        $bidangList = [
            'Bidang Akademik' => [
                'koordinator' => 'Ummi Rufaidah Hamka',
                'anggota' => ['Muhammad Fajri', 'Muh. Adiyaksa Bin Kasman', 'Nurpadila', 'Zulkifli', 'Sahrul'],
            ],
            'Bidang Pengembangan Sumber Daya Mahasiswa' => [
                'koordinator' => 'Ardiansyah',
                'anggota' => ['Eksyel Bongga Upa', 'Salwana S', 'Intan Sahyuni', 'Rusmawati', 'Mima', 'Adilah'],
            ],
            'Bidang Hubungan Masyarakat' => [
                'koordinator' => 'Satriani',
                'anggota' => ['Taufik Rizky', 'Hasriana', 'Ahmad Zul', 'Nurjannah'],
            ],
            'Bidang Kewirausahaan' => [
                'koordinator' => 'Tendriani',
                'anggota' => ['Annisah Qalbi', 'Nurul Izzah', 'Naharuddin', 'Nurul Ramadhani', 'Jernih Ilham'],
            ],
            'Bidang Minat dan Bakat' => [
                'koordinator' => 'Masnur',
                'anggota' => ['Sri Karmila', 'Nurul Hafifah', 'Dwi Erika Putri', 'Asrah', 'Ahmad Surgawan'],
            ],
            'Bidang Pengabdian Masyarakat' => [
                'koordinator' => "Elam Sa'dari",
                'anggota' => ['Nurul Syamsi', 'Nurul Fahira', 'Ade Yusriawan', 'Ahmad Abd Gapri', 'Bintang Rain Heriawan'],
            ],
            'Bidang Komunikasi dan Informasi' => [
                'koordinator' => 'Afdal',
                'anggota' => ['Muh. Aprian Naufal', 'Muh. Reza Adrian A', 'Fajriah', 'Indah Aulia'],
            ],
        ];

        foreach ($bidangList as $divisi => $data) {
            $push('Bidang', $divisi, 'Koordinator', $data['koordinator']);
            foreach ($data['anggota'] as $anggota) {
                $push('Bidang', $divisi, 'Anggota', $anggota);
            }
        }

        // 4. Majelis Pengawas dan Konsultasi (MPK)
        $push('MPK', 'Majelis Pengawas dan Konsultasi (MPK)', 'Ketua MPK', 'Sultan Al Faresi');
        foreach ([
            'Muhammad Azhar',
            'Gunawan',
            'Amel Kalimbuang',
            'Mutiara Ramadani',
            'Tesya Indriani',
            'Harmiani',
            'Gosiyen Monai',
            'Hana',
            'Raih Forgia',
            'Nesti Yulanda',
        ] as $anggotaMpk) {
            $push('MPK', 'Majelis Pengawas dan Konsultasi (MPK)', 'Anggota', $anggotaMpk);
        }

        OrganizationStructure::insert($rows);
    }
}
