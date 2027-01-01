---
name: "Sistem Informasi Administrasi HIMATEKVA"
description: "Standar produk kerja profesional untuk persuratan dan arsip HIMATEKVA"
colors:
  primary: "#2563EB"
  primary-hover: "#1D4ED8"
  navy: "#0F2357"
  navy-deep: "#09173D"
  neutral-bg: "#F5F7FA"
  surface: "#FFFFFF"
  ink: "#0F172A"
  success: "#157A5A"
typography:
  display:
    fontFamily: "\"Plus Jakarta Sans\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  body:
    fontFamily: "\"Plus Jakarta Sans\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "\"Plus Jakarta Sans\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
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
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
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
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "40px"
  input-dark:
    backgroundColor: "{colors.navy-deep}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "48px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "16px"
  tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
---

# Design System: Sistem Informasi Administrasi HIMATEKVA

## Overview

**Creative North Star: "The Category Standard"**

Antarmuka mengikuti standar produk kerja profesional Linear, Vercel, dan Stripe: presisi tipografi, kontras tegas, hierarki yang langsung terbaca, serta kontrol formulir yang rapi tanpa dekorasi berlebih. Setiap permukaan mengutamakan data nyata sistem — periode aktif, kategori agenda `A–E`, antrean surat, dan jejak audit — bukan ilustrasi atau angka contoh.

Identitas organisasi dibawa oleh logo HIMATEKVA di atas panel navy gelap (`#0F2357`), sementara area kerja memakai ground sejuk `#F5F7FA` dengan kartu putih berborder 1px. Kontras antara identitas gelap dan ruang kerja terang memberi orientasi instan antara "siapa kami" dan "apa yang sedang dikerjakan".

**Key Characteristics:**
- Dua dunia yang disengaja: navy untuk identitas & autentikasi, ground terang untuk operasi harian.
- Satu aksen biru `#2563EB` untuk aksi utama dan status aktif; status lain memakai tint semantik.
- Ringkasan angka memakai satu ledger bersambung, bukan deretan kartu KPI berulang.
- Tab memakai segmented control konsisten di seluruh menu.
- Angka memakai `tabular-nums`; seluruh teks memakai Plus Jakarta Sans.

## Colors

Palet dingin dan terkendali: navy sebagai penentu identitas, biru sebagai penentu aksi, slate sebagai penentu hierarki.

### Primary
- **Action Blue** (#2563EB): tombol utama, item navigasi aktif, fokus input, penanda tab aktif.
- **Action Blue Hover** (#1D4ED8): state hover tombol utama dan tautan utama.

### Neutral
- **Identity Navy** (#0F2357): sidebar terautentikasi, header mobile, panel formulir login, footer publik.
- **Deep Field** (#09173D): input pada panel gelap login.
- **App Ground** (#F5F7FA): latar area kerja.
- **Surface** (#FFFFFF): kartu, tabel, ledger, dan panel formulir terang.
- **Ink** (#0F172A): teks utama pada permukaan terang; slate 500/600 untuk teks sekunder.
- **Success** (#157A5A): status selesai/arsip dan penanda integritas.

### Named Rules

**The Two-Domain Rule.** Navy (`#0F2357`) dipakai hanya untuk identitas, navigasi, dan autentikasi; area konten operasional selalu terang (`#F5F7FA`) dengan permukaan putih. Jangan mencampur panel formulir gelap ke dalam halaman kerja.

**The Single Accent Rule.** Satu aksen `#2563EB` menandai aksi utama dan pilihan aktif. Warna status (emerald, amber, rose, sky) hanya tampil pada badge, catatan metrik, dan indikator keadaan — bukan sebagai warna tombol utama.

## Typography

**Display / Body / Label Fonts:** Plus Jakarta Sans (`"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`), self-hosted oleh proyek. Karakternya geometris, rapat, dan tegas pada bobot 700–800 untuk judul, dengan keterbacaan tinggi pada ukuran 11–14px untuk tabel dan formulir.

### Hierarchy
- **Display / Title** (800, 22–24px pada menu; hingga 52px pada halaman publik, tracking `-0.03em` hingga `-0.04em`, line-height 1.15): judul halaman dan judul utama.
- **Section Title** (800, 14px, tracking `-0.015em`): judul panel di dalam kartu.
- **Body** (400–500, 14px, line-height 1.6): paragraf penjelas dan isi formulir.
- **Control / Table** (600–700, 12–13px): tombol, input kompak, sel tabel, dan item navigasi.
- **Label / Column** (700–800, 10–11px, uppercase, tracking `0.09em`–`0.1em`): kepala kolom tabel, label metrik ledger, dan grup navigasi, bukan kicker di atas judul.
- **Numerals:** semua angka status, nomor surat, dan metrik memakai `tabular-nums`.

## Layout

Sidebar tetap lebar `256px` (`lg:w-64`) di desktop dengan konten utama `max-w-[1360px]`, padding `16px` di mobile dan `32px` di `sm+`, serta ritme vertikal `16px` (`space-y-4`) hingga `20px` (`sm:space-y-5`). Di bawah `lg`, sidebar menjadi overlay dari header mobile setinggi `56px`.

Header halaman memakai `.app-page-header`: satu baris judul + subjudul di kiri dan aksi halaman di kanan, dipisahkan garis bawah 1px. Panel yang memuat daftar memakai satu kartu utuh dengan baris bersambung (`divide-y`/`border-b`), bukan kartu per baris. Ringkasan metrik memakai `.app-ledger`: grid bersambung dengan garis 1px, 2 kolom di `sm`, 4 kolom di `xl`. Breakpoint mengikuti Tailwind standar (`sm 640`, `md 768`, `lg 1024`, `xl 1280`).

## Elevation & Depth

Kedalaman bersifat struktural dan lembut: bayangan selalu ber-offset vertikal positif dengan blur besar dan alpha rendah, dipadukan border 1px. Tidak ada bayangan keras zero-offset maupun halo berwarna.

**Shadow Vocabulary:**
- `0 12px 28px -18px rgba(15,35,87,0.28)`: kartu, ledger, dan panel standar (`.app-card`, `.app-ledger`).
- `0 10px 22px -10px rgba(37,99,235,0.6)`: tombol utama dan item navigasi aktif.
- `0 8px 18px -14px rgba(15,35,87,0.4)`: tombol sekunder.
- `0 4px 12px -6px rgba(15,35,87,0.35)`: tab aktif.
- `0 24px 60px -24px rgba(15,35,87,0.45)`: modal dan dialog.

**The Soft Offset Rule.** Bayangan hanya menopang batas kartu, tombol, tab aktif, dan modal; konten tidak dilapisi bayangan tambahan atau gradient dekoratif.

## Shapes

Radius konsisten: `8px` untuk tab, badge, dan elemen kecil; `10px` untuk tombol, input, dan item navigasi; `12px` untuk kartu, ledger, modal, dan panel. Border `1px` memakai `slate-200/90` pada permukaan terang dan `white/15` pada navy. Tidak ada sisi aksen berwarna tunggal pada kartu; status dinyatakan dengan border penuh, tint latar, atau teks berwarna.

## Components

**Primary Button (`.app-btn-primary`).** Aksi utama satu per layar; tinggi `40px`, radius `10px`, biru `#2563EB`, teks putih 12px bold, ikon opsional. Hover `#1D4ED8`; fokus `ring-2 ring-blue-300`; disabled `opacity-60 cursor-not-allowed`.

**Secondary Button (`.app-btn-secondary`).** Aksi pendamping; tinggi `40px`, radius `10px`, putih berborder `slate-200`, teks `slate-700`. Hover `slate-50` + border `slate-300`; fokus `ring-2 ring-blue-300`.

**Inputs (`.app-input`, `.app-input-compact`, `.app-input-dark`).** Tinggi `40px` (compact) atau `48px` (dark), radius `10px`, border `slate-200` atau `white/15` pada navy. Fokus `border-blue-500` + `ring-2 ring-blue-500/20` (dark: `border-blue-400` + `ring-blue-500/35`); caret `#2563EB`.

**Card (`.app-card`).** Permukaan operasi dasar: putih, radius `12px`, border `slate-200/90`, bayangan offset lembut. Header panel memakai garis bawah 1px, bukan kartu bersarang.

**Metric Ledger (`.app-ledger`).** Satu baris ringkasan angka untuk Dashboard, Laporan Agenda, dan Arsip Digital. Tiap sel memuat label kecil uppercase, angka 24px extrabold `tabular-nums`, dan catatan kontekstual; garis pemisah 1px, tanpa ikon hiasan.

**Segmented Tabs (`.app-tab-bar`, `.app-tab`, `.app-tab-active`).** Kontrol pilihan tampilan/grup di dalam satu wadah abu-abu `slate-100/80`, radius `12px`. Tab aktif putih ber-ring `slate-200/80` dengan teks navy; tab nonaktif `slate-600` hover `slate-900`.

**Sidebar Navigation.** Navy `#0F2357`, logo HIMATEKVA + chip periode aktif, dua grup (`Menu Utama`, `Administrasi`), item aktif biru `#2563EB` berbayangan lembut, item nonaktif `slate-300` hover `white/10`.footer memuat profil, peran periode, dan tombol keluar.

**Status Badge (`.app-badge`).** Badge 11px semibold berborder 1px dengan tint semantik (amber untuk diajukan, rose untuk revisi/batal, sky untuk bernomor, emerald untuk diarsipkan, slate untuk draf).

**Global Toast (T01–T05).** Lima varian tetap (sukses, info, peringatan, error, konfirmasi) di kanan bawah, lebar `420px`, judul 14px, subteks 11–11.5px; dipicu dari flash terstruktur maupun peristiwa klien tanpa `toast.download()` manual pada tautan unduh.

## Do's and Don'ts

### Do:
- **Do** pakai logo dan identitas HIMATEKVA pada permukaan autentikasi dan navigasi.
- **Do** tampilkan hanya data nyata dari database (periode aktif, kategori `A–E`, antrean, audit); semua angka memakai `tabular-nums`.
- **Do** satukan metrik ringkas dalam `.app-ledger` dan daftar dalam satu panel bersambung.
- **Do** pakai `.app-page-header`, `.app-tab-bar`, `.app-btn-primary`, dan `.app-btn-secondary` agar konsisten antar menu.
- **Do** beri fokus terlihat (`focus-visible:ring-2`) dan state hover/disabled/empty yang jelas.

### Don't:
- **Don't** pakai grid kartu KPI identik, ikon hiasan pada metrik, atau ilustrasi dekoratif dan demo quick-fill di login.
- **Don't** tambah kicker/eyebrow di atas judul, section number, gradient teks, atau bayangan keras zero-offset.
- **Don't** memakai aksen kedua untuk tombol utama atau mengganti Plus Jakarta Sans dengan font sistem sebagai display voice.
- **Don't** menaruh bar aksen satu sisi pada kartu atau menyisipkan data contoh/hardcoded.
