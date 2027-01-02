---
name: "Sistem Informasi Administrasi HIMATEKVA"
description: "Standar produk kerja profesional untuk persuratan dan arsip HIMATEKVA"
colors:
  primary: "#2563EB"
  primary-hover: "#1D4ED8"
  app-ground: "#F5F7FA"
  sidebar: "#F8FAFC"
  surface: "#FFFFFF"
  ink: "#0F172A"
  ink-muted: "#475569"
  border: "#E2E8F0"
  success: "#157A5A"
  danger: "#DC2626"
  danger-hover: "#B91C1C"
typography:
  display:
    fontFamily: "\"Inter\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  section:
    fontFamily: "\"Inter\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "\"Inter\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "\"Inter\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "20px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "16px"
  tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
---

# Design System: Sistem Informasi Administrasi HIMATEKVA

## Overview

**Creative North Star: "The Category Standard"**

Antarmuka mengikuti standar produk kerja profesional: presisi tipografi, kontras tegas, hierarki yang langsung terbaca, serta kontrol formulir yang rapi tanpa dekorasi berlebih. Setiap permukaan mengutamakan data nyata sistem — periode aktif, kategori agenda `A–E`, antrean surat, dan jejak audit — bukan ilustrasi atau angka contoh.

Identitas organisasi dibawa oleh logo HIMATEKVA. Area kerja memakai ground sejuk `#F5F7FA`, sidebar terang `#F8FAFC`, dan kartu putih berborder 1px agar navigasi dan konten terasa menyatu sebagai satu produk kerja.

**Key Characteristics:**
- Satu dunia visual terang: sidebar `#F8FAFC`, ground kerja `#F5F7FA`, permukaan `#FFFFFF`.
- Satu aksen biru `#2563EB` untuk aksi utama dan status aktif; status lain memakai tint semantik.
- Ringkasan angka memakai satu ledger bersambung, bukan deretan kartu KPI berulang.
- Tab segmented control hanya dipakai untuk penyaringan lokal bila diperlukan (tidak dipaksa di seluruh menu). Sub-modul utama (`Organisasi`, `Template Surat & Sertifikat`, `Log Aktivitas`) dibuka sebagai halaman terpisah — melalui kartu menu/tautan di halaman induk, tombol aksi di header, atau sidebar kiri — bukan dipaksa memakai tab bar horizontal (`.app-tab-bar`) berjejer di dalam area konten.
- Angka memakai `tabular-nums`; teks UI memakai Inter, nomor/kode memakai JetBrains Mono.

## Colors

Palet netral dan terkendali: slate sebagai penentu hierarki, biru sebagai penentu aksi.

### Primary
- **Action Blue** (`#2563EB`): tombol utama, item navigasi aktif, fokus input, penanda tab aktif.
- **Action Blue Hover** (`#1D4ED8`): state hover tombol utama dan tautan utama.

### Neutral
- **App Ground** (`#F5F7FA`): latar area kerja utama.
- **Sidebar** (`#F8FAFC`): sidebar terautentikasi dan header mobile.
- **Surface** (`#FFFFFF`): kartu, tabel, ledger, dan panel formulir.
- **Ink** (`#0F172A`): teks utama.
- **Ink Muted** (`#475569`): teks sekunder/metadata yang tetap lulus kontras AA pada latar terang.
- **Border** (`#E2E8F0`): garis batas utama.

### Semantic
- **Success** (`#157A5A`): status selesai/arsip dan penanda integritas.
- **Danger** (`#DC2626`): tombol hapus dan konfirmasi aksi destruktif.
- **Danger Hover** (`#B91C1C`): state hover aksi destruktif.

### Named Rules

**The Single Accent Rule.** Satu aksen `#2563EB` menandai aksi utama dan pilihan aktif. Warna status (emerald, amber, rose, sky, danger) hanya tampil pada badge, catatan metrik, indikator keadaan, dan konfirmasi aksi destruktif — bukan sebagai warna tombol utama halaman.

**The Soft Offset Rule.** Bayangan hanya menopang batas kartu, tombol, tab aktif, dan modal; konten tidak dilapisi bayangan tambahan atau gradient dekoratif.

## Typography

**UI Font:** Inter (`"Inter", ui-sans-serif, system-ui, sans-serif`), self-hosted via Bunny CDN. **Data/Code Font:** JetBrains Mono untuk nomor surat, kode, dan angka teknis.

### Skala Tunggal
- **24px / ExtraBold (800)**: judul halaman (`.app-page-title`), header utama.
- **20px / Bold (700)**: judul seksi/panel penting.
- **16px / SemiBold (600)**: judul kartu, brand sidebar, subjudul penting.
- **14px / Regular–SemiBold (400–600)**: body, item navigasi, isi tabel, tombol, input.
- **12px / Medium–Bold (500–700)**: label grup, metadata, peran pengguna, badge, caption, tabel sekunder.

### Aturan
- Jangan gunakan ukuran di bawah 12px untuk teks fungsional.
- Semua angka status/nomor surat/metrik memakai `tabular-nums`.
- Label uppercase memakai tracking lebar secukupnya dan tetap 12px.

## Layout

Sidebar tetap lebar `240px` (`lg:w-60`) di desktop dengan konten utama `max-w-[1360px]`, padding `16px` di mobile dan `32px` di `sm+`, serta ritme vertikal `16px–20px`. Di bawah `lg`, sidebar menjadi overlay dari header mobile setinggi `56px`.

Header halaman memakai `.app-page-header`: satu baris judul + subjudul di kiri dan aksi halaman di kanan. Ringkasan metrik memakai `.app-ledger`. Panel daftar memakai satu kartu utuh dengan baris bersambung, bukan kartu per baris.

Untuk halaman formulir kompleks, gunakan layout **2 kolom** di desktop: kolom kiri (`~65%`) untuk seksi input terkelompok dan kolom kanan (`~35%`, `sticky top-6`) untuk ringkasan/pratinjau dan aksi utama. Di bawah `lg`, kolom otomatis bertumpuk vertikal.

## Elevation & Depth

Kedalaman bersifat struktural dan lembut: bayangan selalu ber-offset vertikal positif dengan blur besar dan alpha rendah, dipadukan border 1px.

- `0 12px 28px -18px rgba(15,35,87,0.28)`: kartu, ledger, panel standar.
- `0 10px 22px -10px rgba(37,99,235,0.6)`: tombol utama dan item aktif.
- `0 8px 18px -14px rgba(15,35,87,0.4)`: tombol sekunder.
- `0 24px 60px -24px rgba(15,35,87,0.45)`: modal/dialog.

## Components

**Primary Button (`.app-btn-primary`).** Tinggi `40px`, radius `10px`, biru `#2563EB`, teks putih 14px/12px bold sesuai konteks, fokus ring biru terlihat.

**Secondary Button (`.app-btn-secondary`).** Tinggi `40px`, radius `10px`, putih berborder `slate-200`, teks `slate-700`.

**Danger Button (`.app-btn-danger`).** Tinggi `40px`, radius `10px`, merah `#DC2626` (hover `#B91C1C`), teks putih. Hanya dipakai untuk aksi hapus atau konfirmasi destruktif.

**Inputs (`.app-input`, `.app-input-compact`).** Tinggi `40px`, radius `10px`, border `slate-200`. Fokus `border-blue-500` + `ring-2 ring-blue-500/20`.

**Card (`.app-card`).** Putih, radius `12px`, border `slate-200/90`, bayangan offset lembut.

**Metric Ledger (`.app-ledger`).** Grid bersambung dengan label 12px uppercase, angka 24px extrabold `tabular-nums`, dan catatan 12px.

**Segmented Tabs (`.app-tab-bar`, `.app-tab`, `.app-tab-active`).** Wadah `slate-100/80`, radius `12px`. Tab aktif putih ber-ring `slate-200/80`. Tidak dipaksa dipakai di seluruh menu; sub-modul utama (`Organisasi`, `Template Surat & Sertifikat`, `Log Aktivitas`) dibuka sebagai halaman terpisah — bisa melalui kartu menu/tautan di halaman induk, tombol aksi di header, atau sidebar kiri (tidak wajib semuanya menjadi item baru di sidebar) — bukan dipaksa memakai tab bar horizontal (`.app-tab-bar`) berjejer di dalam area konten.

**Document Preview Lightbox.** Backdrop gelap layar penuh (`bg-slate-950/85 backdrop-blur-sm`). Kontainer modal wajib menggunakan tinggi pasti `h-[90vh]` (bukan hanya `max-h-[90vh]`) dengan `flex flex-col overflow-hidden`. Header dan footer menggunakan `shrink-0`, sedangkan area pratinjau dokumen menggunakan `flex-1 min-h-0` agar konten (PDF, gambar, maupun dokumen lain) tidak terpotong di berbagai ukuran layar. Header memuat tombol **Pop-out** (buka tab baru/layar penuh), **Unduh**, dan **Tutup**.

**Sidebar Navigation.** Lebar `240px`, latar `#F8FAFC`, border kanan `slate-200`. Brand (logo + HIMATEKVA + FKIP) di atas, chip periode aktif, tiga grup (`Menu Utama`, `Administrasi`, dan `Pengaturan` khusus `admin`/`sekum`) dengan label grup `12px` uppercase `slate-500`, item aktif biru `#EFF6FF` + teks `#2563EB`, item nonaktif `slate-600`. Footer memuat avatar, nama (`line-clamp-2`), peran periode, dan tombol keluar.

**Status Badge (`.app-badge`).** 12px semibold berborder 1px dengan tint semantik.

## Accessibility

- Target sentuh minimum 44px pada kontrol mobile/overlay.
- Fokus terlihat (`focus-visible:ring-2`).
- Kontras teks sekunder minimum WCAG AA 4.5:1 pada latar terang.
- Sidebar/nav memakai label aksesibel (`aria-label`).

## Do's and Don'ts

### Do:
- Gunakan Inter untuk UI dan JetBrains Mono untuk nomor/kode.
- Gunakan skala font tunggal 12/14/16/20/24.
- Gunakan sidebar terang `#F8FAFC` yang konsisten dengan ground aplikasi.
- Gunakan tinggi pasti (`h-[90vh]`) dan `flex-1 min-h-0` pada modal pratinjau dokumen.
- Tampilkan data nyata dari database; angka memakai `tabular-nums`.

### Don't:
- Jangan memakai font di bawah 12px untuk teks fungsional.
- Jangan memakai `Plus Jakarta Sans` atau alias `font-serif`.
- Jangan memakai warna `danger` (`#DC2626`) sebagai tombol aksi utama halaman.
- Jangan memotong nama pengguna/peran penting tanpa fallback yang terbaca.
- Jangan memakai warna sekunder yang gagal kontras AA pada latar terang.