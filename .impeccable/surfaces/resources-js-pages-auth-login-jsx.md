---
version: 1
slug: "resources-js-pages-auth-login-jsx"
primary_target: "resources/js/Pages/Auth/Login.jsx"
related_targets: []
---

## Scope

- Target: `resources/js/Pages/Auth/Login.jsx`
- Mode: Operate | Audience: Sekretaris Umum (desktop), pengurus aktif lintas perangkat
- Job: autentikasi akun pengurus untuk membuka sistem administrasi persuratan
- Proof: logo & identitas HIMATEKVA, tautan lupa kata sandi, bantuan Admin HIMATEKVA
- Constraints: hapus ilustrasi kartu dekoratif dan demo quick-fill; tidak mengikuti `DESAIN.md`; Inter; responsif desktop & mobile

## Direction contract

- **THESIS:** Halaman login memakai standar produk kerja profesional: dua kolom seimbang, satu formulir yang jelas, tanpa ilustrasi dekoratif atau tombol demo. Menolak layout split putih-navy dengan kartu ilustrasi palsu.
- **OWN-WORLD:** Ground putih `#FFFFFF` untuk identitas, panel gelap `#0F2357` untuk formulir, aksen `#2563EB`, teks slate; Plus Jakarta Sans (font proyek) di seluruh permukaan; garis 1px, radius 10-12px, bayangan ber-offset lembut.
- **STORY:** Sekretaris Umum membaca identitas HIMATEKVA, periode aktif, kategori agenda A-E, dan alur persuratan di sisi kiri, mengisi email dan kata sandi di sisi kanan, menekan "Masuk ke Sistem", atau memakai "Lupa kata sandi?" dan kontak Admin saat ada kendala.
- **FIRST VIEWPORT:** Desktop 1440x900 - kiri 48% memuat logo + chip periode, judul, ringkasan fungsi, strip fakta sistem (periode aktif, 5 kode agenda A-E, jejak audit aktif), tabel kategori agenda A-E, dan strip 4 langkah alur kerja; kanan 52% memuat "Login", dua field berlabel (dengan toggle tampilkan/sembunyikan kata sandi sebagai adaptasi aksesibilitas), tautan reset, tombol utama penuh, dan footer bantuan. Mobile menumpuk satu kolom dengan formulir lebih dulu.
- **FORM:** The category standard (canon), dipilih pengguna; `seed: none (pinned)` - "The category standard: Halaman login standar yang dieksekusi dengan ketelitian penuh." Patokan kualitas: Linear, Vercel, Stripe.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
