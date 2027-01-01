# Design System & UI Specification — Sistem Informasi Administrasi HIMATEKVA

> **Versi Dokumen:** 1.1 (Selaras dengan PRD v0.15 & Final UI FigCraft)
>
> **Target Stack:** Laravel + Inertia.js (React) + Tailwind CSS
>
> **Pengguna Utama:** Sekretaris Umum, Sekretaris Panitia, Bidang, Ketua (Monitor), Admin

## 1. Prinsip Desain Utama

1. **Satu Aktor Persetujuan:** Sekretaris Umum adalah satu-satunya pihak yang memeriksa, menyetujui, dan menerbitkan nomor untuk seluruh surat (jalur Himpunan maupun Kepanitiaan). Tidak ada status `Menunggu Ketua` atau `Disetujui Ketua` di dalam sistem.

2. **Bersih & Fungsional:** Tampilan bergaya *modern SaaS* yang terang, kontras tinggi, dan bebas jargon pengembang.

3. **Konsisten Lintas Halaman:** Semua halaman utama menggunakan lebar desktop standar `1440px` dengan tinggi frame/sidebar yang menyesuaikan isi konten (tanpa *overflow* terpotong).

## 2. Palet Warna (Color Tokens)

### Warna Dasar & Permukaan

| Token | Hex | Tailwind | Penggunaan | 
| ----- | ----- | ----- | ----- | 
| `Background` | `#F8FAFC` | `bg-slate-50` | Latar belakang utama halaman konten | 
| `Surface` | `#FFFFFF` | `bg-white` | Kartu (Card), Panel Detail, Modal, Tabel | 
| `Border` | `#E2E8F0` | `border-slate-200` | Garis tepi kartu, input, dan divider utama | 
| `Divider Soft` | `#F1F5F9` | `border-slate-100` | Pemisah baris di dalam tabel/daftar | 
| `Text Primary` | `#0F172A` | `text-slate-900` | Judul halaman, perihal surat, angka KPI | 
| `Text Secondary` | `#475569` | `text-slate-600` | Teks isi, label navigasi, metadata | 
| `Text Muted` | `#64748B` | `text-slate-500` | Keterangan tambahan, placeholder, timestamp | 

### Warna Aksen & Semantik

| Peran | Hex | Tailwind | Penggunaan | 
| ----- | ----- | ----- | ----- | 
| `Primary` | `#2563EB` | `bg-blue-600` | Tombol aksi utama, tab aktif, border kartu aktif | 
| `Primary Soft` | `#EFF6FF` | `bg-blue-50` | Latar item sidebar aktif, badge `Bernomor` | 
| `Success` | `#16A34A` | `text-green-600` | Badge `Diarsipkan`, status selesai | 
| `Warning` | `#D97706` | `text-amber-600` | Badge `Perlu Revisi`, indikator waktu | 
| `Danger` | `#DC2626` | `text-red-600` | Badge `Dibatalkan`, peringatan `1 batal`, aksi destruktif | 

### Warna Sidebar (Clean White)

* **Background:** `#FFFFFF` dengan border kanan `1px solid #E2E8F0`

* **Item Default:** `#475569`

* **Item Aktif:** Background `#EFF6FF`, teks & ikon `#2563EB`, `border-radius: 8px`

## 3. Tipografi & Skala Huruf

* **Font Utama (UI & Judul):** `Inter`

* **Font Monospace (Nomor Surat & Angka Kode):** `JetBrains Mono`

Gunakan **skala ukuran huruf** standar berikut:

| Ukuran | Class Tailwind | Bobot (Weight) | Penggunaan | 
| ----- | ----- | ----- | ----- | 
| **`28px`** | `text-[28px] leading-9` | `700` (Bold) | Angka utama pada Kartu Statistik (KPI) | 
| **`24px`** | `text-2xl leading-8 tracking-tight` | `800` (ExtraBold) | **Judul Halaman (Header)** | 
| **`16px`** | `text-base leading-6` | `600` (SemiBold) | Judul Kartu, Judul Modal, Sub-judul | 
| **`14px`** | `text-sm leading-5` | `400` / `500` / `600` | Isi teks, label menu, tombol, baris tabel | 
| **`12px`** | `text-xs leading-4` | `500` / `600` | Badge status, label kode, keterangan meta | 

## 4. Standar `border-radius` & Spacing

| Komponen | Nilai Radius | Tailwind | Catatan | 
| ----- | ----- | ----- | ----- | 
| **Modal & Drawer** | `16px` | `rounded-2xl` | Pojok luar overlay | 
| **Card / Panel / Tabel** | `12px` | `rounded-xl` | KPI card, list card surat, panel detail | 
| **Tombol, Input, Dropdown** | `8px` | `rounded-lg` | Search bar, CTA button, kotak info | 
| **Badge / Status Chip** | `999px` | `rounded-full` | Status surat, jalur, tag peringatan | 
| **Badge Kode (`A`–`E`)** | `6px` | `rounded-md` | Gunakan `JetBrains Mono` | 

* **Touch / Click Target:** Minimal tinggi **`32px`** untuk tombol aksi di dalam tabel (`Periksa`, `Lihat`, `Kelola`).

* **Jarak Aksi Cepat (Dashboard):** `gap: 12px` (`gap-3`).

* **Layout Desktop:** Lebar standar `1440px`, sidebar kiri `240px`–`260px`.

## 5. Kamus UX Writing (Standar Bahasa Antarmuka)

Selalu gunakan istilah ramah pengguna berikut dan hindari kode pengembang:

| ❌ Hindari | ✅ Gunakan | 
| ----- | ----- | 
| `Permintaan Surat` (sebagai tombol) | **`+ Buat Permintaan`** (nama tab tetap `Permintaan Surat`) | 
| `+ Unggah Arsip Lama` | **`+ Unggah Dokumen`** (mencakup LPJ, Proposal, Notulensi & Arsip Lama) | 
| `F-06`, `F-16`, `FR-007` | *(Hapus dari UI pengguna)* | 
| `Panitia (Skip Ketua)` | **`Panitia`** atau **`Panitia (tanpa persetujuan Ketua)`** | 
| `Melewati SLA 48 jam` | **`Lebih dari 48 jam`** | 
| `Read-Only` | **`Hanya baca`** | 
| `Detail` (di kolom aksi) | **`Periksa`** (butuh tindakan) / **`Lihat`** (hanya tinjau) | 
| `Kode A`, `Kode B`, ... | **`A · Internal`**, **`B · Eksternal`**, **`C · Tugas/Mandat`**, **`D · Sertifikat`**, **`E · Keputusan`** | 
| Masuk Cepat tanpa label | **`Mode Demo`** (untuk tombol masuk cepat peran di halaman Login) | 

## 6. Spesifikasi Komponen Kunci

### A. Kartu "Nomor Surat Terakhir (2026)" (Dashboard)

* **Tanpa progress bar** (karena nomor surat tidak memiliki batas maksimal/kuota).

* Setiap baris dipisahkan garis tipis `#F1F5F9` dan terdiri dari 3 elemen sejajar:

  1. **Kiri:** Badge kode (`A`–`E`) + nama jenis tanpa bullet ganda (`Internal`, `Eksternal`, `Tugas/Mandat`, `Sertifikat`, `Keputusan`).

  2. **Tengah/Kanan (`JetBrains Mono`):** Nomor terakhir (`A.046`, `B.019` + badge merah `1 batal`, `C.012`, `D.004`, `E.012`).

  3. **Paling Kanan:** Tombol teks **`Lihat`** (`#2563EB`, min-height `32px`) menuju `Laporan Agenda`.

* **Footer Kartu:** Kotak info (`border-radius: 8px`) berisi: *"Revisi mempertahankan nomor. Nomor surat batal tidak dipakai ulang."*

### B. Kartu Daftar Surat (Persuratan)

* Baris atas sejajar: Pill **`Kode · Jenis`** dan **`Jalur`** di kiri atas, badge **Status** di kanan atas.

* Baris tengah: Judul/perihal surat (`14px`, SemiBold).

* Baris bawah: Nomor surat (`JetBrains Mono`, `12px`) dan keterangan waktu jika melewati batas (`Lebih dari 48 jam`).

### C. Panel Detail & Aksi Persetujuan (Sekretaris Umum)

* Tombol utama **`Setujui & Terbitkan Nomor`** (`#2563EB`) dan tombol sekunder **`Minta Revisi`** berada di satu grup aksi utama.

* Tombol destruktif **`Batalkan Surat`** dipisahkan dari grup utama menggunakan gaya tombol teks merah (*ghost/text button*).

* **Badge Status Surat yang Berlaku:** `Draf`, `Diajukan`, `Perlu Revisi`, `Bernomor`, `Diarsipkan`, `Dibatalkan`.

### D. Tab & Modal di Arsip Digital

* Tab navigasi (`underline` biru `#2563EB` saat aktif): `Semua`, `Surat Keluar`, `Surat Masuk`, `Dokumen Organisasi`, `Arsip Lama`.

* Tombol header: **`+ Unggah Dokumen`** → membuka modal dengan pilihan:

  1. `Dokumen Organisasi (Periode Aktif)` — Proposal, LPJ, Notulensi, Lainnya.

  2. `Arsip Lama` — dokumen/surat dari periode sebelumnya (opsional nomor asli `JetBrains Mono`).