<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Cetak Buku Agenda — HIMATEKVA ({{ $activePeriodName }})</title>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.bunny.net" crossorigin />
        <link
            href="https://fonts.bunny.net/css?family=inter:400,500,600,700&display=swap"
            rel="stylesheet"
        />
        <style>
            @page {
                size: A4 landscape;
                margin: 14mm 15mm;
            }
            *,
            *::before,
            *::after {
                box-sizing: border-box;
            }
            body {
                margin: 0;
                padding: 24px;
                font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
                font-size: 11px;
                line-height: 1.45;
                color: #0f172a;
                background: #f1f5f9;
            }
            .toolbar {
                max-width: 1120px;
                margin: 0 auto 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 12px 16px;
                border-radius: 12px;
                background: #ffffff;
                border: 1px solid #e2e8f0;
                box-shadow: 0 4px 12px -6px rgba(15, 23, 42, 0.12);
            }
            .toolbar-actions {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .btn-print {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 8px 16px;
                border: none;
                border-radius: 8px;
                background: #2563eb;
                color: #ffffff;
                font-family: inherit;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
            }
            .btn-print:hover {
                background: #1d4ed8;
            }
            .btn-back {
                display: inline-flex;
                align-items: center;
                padding: 8px 14px;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                background: #ffffff;
                color: #334155;
                font-family: inherit;
                font-size: 12px;
                font-weight: 600;
                text-decoration: none;
            }
            .sheet {
                max-width: 1120px;
                margin: 0 auto;
                background: #ffffff;
                padding: 28px 32px;
                border-radius: 12px;
                border: 1px solid #e2e8f0;
            }
            .kop {
                display: flex;
                align-items: center;
                gap: 16px;
                padding-bottom: 12px;
                border-bottom: 3px double #0f172a;
            }
            .kop img {
                width: 64px;
                height: 64px;
                object-fit: contain;
                flex-shrink: 0;
            }
            .kop-text {
                flex: 1;
                text-align: center;
            }
            .kop-text .org {
                margin: 0;
                font-size: 14px;
                font-weight: 700;
                letter-spacing: 0.02em;
                text-transform: uppercase;
            }
            .kop-text .faculty {
                margin: 2px 0 0;
                font-size: 12px;
                font-weight: 600;
                text-transform: uppercase;
                color: #1e293b;
            }
            .kop-text .addr {
                margin: 3px 0 0;
                font-size: 10px;
                color: #475569;
            }
            .doc-title {
                text-align: center;
                margin: 16px 0 12px;
            }
            .doc-title h1 {
                margin: 0;
                font-size: 15px;
                font-weight: 700;
                letter-spacing: 0.03em;
                text-transform: uppercase;
            }
            .doc-title p {
                margin: 4px 0 0;
                font-size: 11px;
                color: #475569;
            }
            .meta-grid {
                display: flex;
                flex-wrap: wrap;
                justify-content: space-between;
                gap: 8px 20px;
                padding: 8px 12px;
                margin-bottom: 14px;
                border-radius: 8px;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                font-size: 10.5px;
            }
            .recap-grid {
                display: grid;
                grid-template-columns: repeat(7, minmax(0, 1fr));
                gap: 8px;
                margin-bottom: 16px;
            }
            .recap-box {
                padding: 8px 10px;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                background: #ffffff;
            }
            .recap-box .label {
                font-size: 9.5px;
                font-weight: 600;
                color: #475569;
                text-transform: uppercase;
            }
            .recap-box .val {
                margin-top: 3px;
                font-size: 14px;
                font-weight: 700;
                font-variant-numeric: tabular-nums;
                color: #0f172a;
            }
            .recap-box .sub {
                margin-top: 1px;
                font-size: 9px;
                color: #64748b;
            }
            .section-heading {
                margin: 14px 0 8px;
                font-size: 11.5px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.02em;
                color: #0f172a;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 14px;
            }
            thead {
                display: table-header-group;
            }
            tr {
                break-inside: avoid;
                page-break-inside: avoid;
            }
            th,
            td {
                border: 1px solid #cbd5e1;
                padding: 6px 8px;
                text-align: left;
                vertical-align: top;
            }
            th {
                background: #f1f5f9;
                font-size: 10px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.02em;
                color: #1e293b;
            }
            td {
                font-size: 10.5px;
                color: #0f172a;
            }
            .mono {
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-size: 10px;
                white-space: nowrap;
            }
            .center {
                text-align: center;
            }
            .sign-block {
                margin-top: 24px;
                break-inside: avoid;
                page-break-inside: avoid;
            }
            .sign-date {
                text-align: right;
                margin-bottom: 12px;
                font-size: 11px;
            }
            .sign-cols {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 40px;
                text-align: center;
            }
            .sign-role {
                font-weight: 600;
                margin-bottom: 58px;
            }
            .sign-name {
                font-weight: 700;
                text-decoration: underline;
            }
            @media print {
                body {
                    background: #ffffff;
                    padding: 0;
                }
                .toolbar {
                    display: none !important;
                }
                .sheet {
                    max-width: none;
                    border: none;
                    border-radius: 0;
                    padding: 0;
                }
            }
        </style>
    </head>
    <body>
        <div class="toolbar">
            <div>
                <strong style="font-size: 13px;">Pratinjau Cetak Buku Agenda (LPJ)</strong>
                <div style="font-size: 11px; color: #64748b;">
                    Gunakan <strong>Simpan sebagai PDF</strong> pada dialog cetak browser (A4 Landscape).
                </div>
            </div>
            <div class="toolbar-actions">
                <a href="{{ route('laporan.index', array_filter($filters)) }}" class="btn-back">
                    &larr; Kembali ke Laporan
                </a>
                <button type="button" onclick="window.print()" class="btn-print">
                    Cetak / Simpan PDF
                </button>
            </div>
        </div>

        <main class="sheet">
            {{-- Kop Surat Resmi --}}
            <header class="kop">
                <img src="{{ asset('images/logo-himatekva.png') }}" alt="Logo HIMATEKVA" />
                <div class="kop-text">
                    <p class="org">Himpunan Mahasiswa Teknologi dan Vokasi (HIMATEKVA)</p>
                    <p class="faculty">Fakultas Keguruan dan Ilmu Pendidikan &middot; Universitas Sulawesi Barat</p>
                    <p class="addr">Jl. Prof. Dr. Baharuddin Lopa, SH. Talumung, Majene &middot; Email: himatekvafkipunsulbar@gmail.com</p>
                </div>
                <div style="width: 64px; flex-shrink: 0;"></div>
            </header>

            {{-- Judul & Metadata --}}
            <div class="doc-title">
                <h1>Buku Agenda Surat Keluar &amp; Masuk</h1>
                <p>Periode Kepengurusan {{ $activePeriodName }}</p>
            </div>

            <div class="meta-grid">
                <div>
                    <strong>Tahun / Filter:</strong>
                    {{ $filters['tahun'] && $filters['tahun'] !== 'all' ? $filters['tahun'] : 'Semua Tahun' }}
                    @if ($filters['kode'] !== '')
                        &middot; Kode {{ $filters['kode'] }}
                    @endif
                    @if ($filters['status'] !== '')
                        &middot; Status {{ $filters['status'] }}
                    @endif
                </div>
                <div>
                    <strong>Rentang Tanggal:</strong>
                    {{ $filters['dari_tanggal'] ?: 'Awal' }} s.d. {{ $filters['sampai_tanggal'] ?: 'Sekarang' }}
                </div>
                <div>
                    <strong>Tanggal Cetak:</strong> {{ $printedAtWita }}
                </div>
            </div>

            {{-- Rekapitulasi Jumlah Surat per Kode A-E --}}
            <div class="recap-grid">
                @foreach ($recapByCode as $recap)
                    <div class="recap-box">
                        <div class="label">{{ $recap['kode'] }} &middot; {{ $recap['label'] }}</div>
                        <div class="val">{{ $recap['total'] }}</div>
                        <div class="sub">{{ $recap['cancelled'] }} dibatalkan</div>
                    </div>
                @endforeach
                <div class="recap-box">
                    <div class="label">Total Keluar</div>
                    <div class="val">{{ $letters->count() }}</div>
                    <div class="sub">{{ $totalCancelled }} batal</div>
                </div>
                <div class="recap-box">
                    <div class="label">Surat Masuk</div>
                    <div class="val">{{ $incomingLetters->count() }}</div>
                    <div class="sub">Tercatat</div>
                </div>
            </div>

            {{-- Tabel Surat Keluar --}}
            <div class="section-heading">Daftar Surat Keluar</div>
            <table>
                <thead>
                    <tr>
                        <th class="center" style="width: 36px;">No</th>
                        <th style="width: 210px;">Nomor Surat</th>
                        <th style="width: 84px;">Tanggal</th>
                        <th class="center" style="width: 48px;">Kode</th>
                        <th>Perihal</th>
                        <th style="width: 170px;">Tujuan / Penerima</th>
                        <th style="width: 90px;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($letters as $index => $letter)
                        <tr>
                            <td class="center">{{ $index + 1 }}</td>
                            <td class="mono">{{ $letter->nomor ?? 'Belum bernomor' }}</td>
                            <td>{{ $letter->tanggal?->format('d/m/Y') ?? '—' }}</td>
                            <td class="center"><strong>{{ $letter->category?->kode ?? '—' }}</strong></td>
                            <td>{{ $letter->perihal }}</td>
                            <td>{{ $letter->penerima ?? '—' }}</td>
                            <td>{{ $letter->status }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="center" style="padding: 16px; color: #64748b;">
                                Tidak ada data surat keluar pada filter ini.
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>

            {{-- Tabel Surat Masuk (jika ada) --}}
            @if ($incomingLetters->isNotEmpty())
                <div class="section-heading">Daftar Surat Masuk</div>
                <table>
                    <thead>
                        <tr>
                            <th class="center" style="width: 36px;">No</th>
                            <th style="width: 210px;">Nomor Asal</th>
                            <th style="width: 84px;">Tgl Terima</th>
                            <th>Perihal</th>
                            <th style="width: 210px;">Asal / Pengirim</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($incomingLetters as $index => $incoming)
                            <tr>
                                <td class="center">{{ $index + 1 }}</td>
                                <td class="mono">{{ $incoming->nomor_asal }}</td>
                                <td>{{ $incoming->tanggal_terima?->format('d/m/Y') ?? '—' }}</td>
                                <td>{{ $incoming->perihal }}</td>
                                <td>{{ $incoming->pengirim }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            @endif

            {{-- Blok Tanda Tangan --}}
            <section class="sign-block">
                <div class="sign-date">
                    Majene, {{ $printedDateWita }}
                </div>
                <div class="sign-cols">
                    <div>
                        <div class="sign-role">Mengetahui,<br />Ketua Umum HIMATEKVA</div>
                        <div class="sign-name">{{ $ketuaUmum }}</div>
                    </div>
                    <div>
                        <div class="sign-role">Menyetujui,<br />Sekretaris Umum HIMATEKVA</div>
                        <div class="sign-name">{{ $sekretarisUmum }}</div>
                    </div>
                </div>
            </section>
        </main>
    </body>
</html>
