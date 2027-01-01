# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Sekretaris Umum (Primary Approver & Issuer):** Satu-satunya aktor yang memeriksa pengajuan surat, menyetujui, menerbitkan nomor surat otomatis (jalur Himpunan maupun Kepanitiaan), mengelola surat masuk, mengunggah templat resmi DOCX, dan mengarsipkan berkas final.
- **Admin:** Mengelola akun pengurus aktif, penugasan per periode, format penomoran surat, serta checklist penutupan periode (syarat minimal 2 admin aktif).
- **Ketua (Monitor):** Memantau ringkasan dashboard, riwayat status surat, Buku Agenda, dan log audit tanpa melakukan persetujuan di dalam sistem.
- **Sekretaris Panitia, Bidang, Bendahara, & Pengurus:** Mengajukan permintaan surat beserta draf `.docx`, memantau status antrean, mengunduh templat resmi, dan mengakses arsip digital sesuai hak klasifikasi.
- **Non-Pengguna:** Anggota biasa tidak memiliki akun di dalam sistem.

## Product Purpose

Sistem Informasi Administrasi HIMATEKVA adalah aplikasi web internal untuk mengelola siklus administrasi persuratan dan pengarsipan digital organisasi mahasiswa HIMATEKVA (FKIP Universitas Sulawesi Barat) lintas periode kepengurusan.

Keberhasilan produk diukur dari:
- Penomoran surat kategori `A–E` yang otomatis, bebas duplikasi, dan menjamin nomor yang dibatalkan tetap tercatat serta tidak dipakai ulang.
- Alur persuratan yang ringkas dari pengajuan permintaan hingga pengarsipan berkas final (tanda tangan dan stempel dilakukan secara luring di luar sistem).
- Seluruh arsip digital (`Surat Keluar`, `Surat Masuk`, `Dokumen Organisasi`, `Arsip Lama`) tersimpan secara privat, terklasifikasi, dan tercatat otomatis pada log audit saat dipratinjau atau diunduh.
- Serah terima periode kepengurusan berjalan rapi dengan status periode sebelumnya menjadi hanya baca.

## Positioning

Dirancang khusus untuk tata kelola administrasi organisasi kemahasiswaan dengan model persetujuan tunggal di Sekretaris Umum (tanpa alur persetujuan berjenjang ke Ketua maupun disposisi surat masuk di dalam sistem) serta perlindungan integritas nomor agenda dan riwayat periode hanya baca.

## Operating Context

- **Lingkungan Kerja:** Aplikasi web responsif desktop dan mobile yang diakses pengurus melalui akun pribadi (tanpa akun bersama).
- **Dokumen & Materi:** Pengajuan dan templat resmi menggunakan format `.docx` (tanpa editor dokumen di dalam aplikasi); berkas final hasil tanda tangan & stempel luring diunggah dalam format PDF/DOC/DOCX; pindaian surat masuk menggunakan PDF/JPG/PNG; ekspor Buku Agenda mendukung CSV/XLSX.
- **Penyimpanan:** Berkas privat disimpan di penyimpanan lokal (`storage/app/private`) dan dilayani melalui endpoint terkontrol dengan pencatatan SHA-256 hash dan log audit.

## Capabilities and Constraints

- **Penomoran Otomatis (`A–E`):** Kategori `A` (Internal), `B` (Eksternal), `C` (Tugas/Mandat), `D` (Sertifikat), `E` (Keputusan/SK). Nomor terbit dengan penguncian transaksi database; revisi mempertahankan nomor yang sama; nomor berstatus `Dibatalkan` tetap tampil di Buku Agenda dan tidak dipakai ulang; urutan direset per tahun.
- **Status & Soft Delete:** Data penting (`users`, `periods`, `units`, `letter_requests`, `letters`, `documents`, `incoming_letters`) menggunakan soft delete agar tidak ada penghapusan permanen. `audit_logs` bersifat hanya baca.
- **Klasifikasi Arsip:** `Umum`, `Unit`, `Keuangan`, `Terbatas`.
- **Periode & Penugasan:** Peran (`ketua`, `sekretaris_umum`, `sekretaris_panitia`, `bidang`, `bendahara`, `pengurus`) dan hak `admin` terikat per periode pada tabel `assignments` (tanpa tabel Roles/Permissions terpisah). Penutupan periode mensyaratkan tidak ada surat terbuka, berkas final lengkap, dan minimal 2 admin aktif.
- **Batasan:** Tidak ada mode offline dan tidak ada editor `.docx` bawaan di dalam aplikasi.

## Brand Commitments

- **Nama Resmi:** HIMATEKVA — Himpunan Mahasiswa Jurusan Pendidikan Teknologi dan Vokasi, FKIP Universitas Sulawesi Barat.
- **Aset Resmi:** Logo organisasi di `public/images/logo-himatekva.png`.
- **Bahasa Antarmuka:** Bahasa Indonesia yang lugas, ramah pengguna, dan bebas jargon pengembang (misalnya menggunakan istilah `Hanya baca`, `Lebih dari 48 jam`, `Periksa` / `Lihat`).
- **Patokan Kualitas Antarmuka:** Standar produk kerja profesional Linear, Vercel, dan Stripe — tipografi presisi, kontras tegas, hierarki jelas, dan state formulir yang rapi tanpa dekorasi berlebih.

## Evidence on Hand

- Skema basis data MySQL (`db_himatekva`) dengan 14 tabel dan seeder awal periode `2026/2027` (`database/seeders/DatabaseSeeder.php`).
- Spesifikasi UI & UX Writing di `DESAIN.md`.
- Halaman terimplementasi: `Login`, `Dashboard`, `Persuratan` (4 tab), `Arsip Digital` (5 sub-tab & mode grid), `Laporan Agenda`, dan `Organisasi & Pengaturan`.

## Product Principles

1. **Satu Aktor Persetujuan:** Sekretaris Umum adalah satu-satunya penentu pemeriksaan, penerbitan nomor, dan pengarsipan surat untuk jalur Himpunan maupun Kepanitiaan.
2. **Integritas Nomor & Jejak Audit:** Nomor yang sudah terbit bersifat permanen (revisi mempertahankan nomor, batal tidak dipakai ulang) dan setiap akses berkas privat tercatat otomatis.
3. **Alur Luring-Daring yang Realistis:** Aplikasi mengelola pengajuan, penomoran, dan arsip; penyuntingan `.docx` serta tanda tangan dan stempel tetap dilakukan di luar sistem.
4. **Kesinambungan Antar Periode:** Penutupan periode mengunci arsip lama menjadi hanya baca sehingga serah terima kepengurusan tetap akuntabel.

## Accessibility & Inclusion

- Antarmuka web responsif untuk desktop dan layar mobile standar dengan kontras teks dan keterbacaan dasar yang jelas; tidak ada kewajiban standar WCAG formal atau dukungan offline khusus.
