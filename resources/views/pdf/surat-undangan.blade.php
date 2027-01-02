<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Undangan - {{ $nomor }}</title>
    <style>
        @page {
            size: A4 portrait;
            margin: 1.5cm 2cm 1.8cm 2cm;
        }
        body {
            font-family: "Times New Roman", "DejaVu Serif", serif;
            font-size: 11.5pt;
            line-height: 1.45;
            color: #111111;
            margin: 0;
            padding: 0;
        }
        .kop-table {
            width: 100%;
            border-collapse: collapse;
        }
        .kop-logo-cell {
            width: 74px;
            vertical-align: middle;
            text-align: center;
        }
        .kop-logo {
            width: 66px;
            height: 66px;
            object-fit: contain;
        }
        .kop-logo-placeholder {
            width: 64px;
            height: 64px;
            border: 1px dashed #94a3b8;
            display: inline-block;
            line-height: 64px;
            font-size: 8pt;
            color: #64748b;
            text-align: center;
        }
        .kop-text-cell {
            text-align: center;
            vertical-align: middle;
            padding: 0 8px;
        }
        .kop-title {
            font-size: 11.5pt;
            font-weight: bold;
            text-transform: uppercase;
            line-height: 1.25;
            letter-spacing: 0.2px;
        }
        .kop-address {
            font-size: 9pt;
            margin-top: 4px;
            line-height: 1.3;
        }
        .kop-divider {
            border-top: 3px solid #000000;
            border-bottom: 1px solid #000000;
            height: 2px;
            margin-top: 6px;
            margin-bottom: 14px;
        }
        .date-row {
            text-align: right;
            margin-bottom: 10px;
        }
        .meta-table {
            border-collapse: collapse;
            margin-bottom: 16px;
        }
        .meta-table td {
            padding: 1.5px 4px 1.5px 0;
            vertical-align: top;
        }
        .meta-label {
            width: 82px;
        }
        .meta-colon {
            width: 14px;
            text-align: center;
        }
        .recipient {
            margin-bottom: 16px;
        }
        .salam {
            font-style: italic;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .paragraph {
            text-align: justify;
            text-indent: 28px;
            margin: 0 0 10px 0;
        }
        .schedule-table {
            border-collapse: collapse;
            margin: 8px 0 12px 28px;
            width: 90%;
        }
        .schedule-table td {
            padding: 2.5px 4px;
            vertical-align: top;
            border: none;
        }
        .schedule-label {
            width: 115px;
        }
        .schedule-colon {
            width: 14px;
            text-align: center;
        }
        .signature-section {
            margin-top: 24px;
            width: 100%;
            page-break-inside: avoid;
        }
        .sig-heading {
            text-align: center;
            font-weight: bold;
            margin-bottom: 8px;
        }
        .sig-table {
            width: 100%;
            border-collapse: collapse;
        }
        .sig-cell {
            width: 50%;
            text-align: center;
            vertical-align: top;
            padding: 0 8px;
        }
        .sig-space {
            height: 58px;
            position: relative;
        }
        .sig-img {
            max-height: 54px;
            max-width: 140px;
            object-fit: contain;
        }
        .sig-name {
            font-weight: bold;
            text-decoration: underline;
        }
        .sig-center {
            margin-top: 18px;
            text-align: center;
        }
    </style>
</head>
<body>
    @php
        $leftLogoPath = public_path('images/logo-unsulbar.png');
        $rightLogoPath = public_path('images/logo-himatekva.png');
        $ttdPath = public_path('images/ttd-ketua.png');
        $stempelPath = public_path('images/stempel-himatekva.png');

        $toDataUri = function (string $path): ?string {
            if (! is_file($path)) {
                return null;
            }
            $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION) ?: 'png');
            $mime = $ext === 'jpg' || $ext === 'jpeg' ? 'image/jpeg' : 'image/png';
            return 'data:' . $mime . ';base64,' . base64_encode((string) file_get_contents($path));
        };

        $leftLogo = $toDataUri($leftLogoPath) ?: $toDataUri($rightLogoPath);
        $rightLogo = $toDataUri($rightLogoPath);
        $ttdImg = $toDataUri($ttdPath);
        $stempelImg = $toDataUri($stempelPath);
    @endphp

    <!-- Kop Surat Resmi -->
    <table class="kop-table">
        <tr>
            <td class="kop-logo-cell">
                @if ($leftLogo)
                    <img src="{{ $leftLogo }}" alt="Logo Kiri" class="kop-logo">
                @else
                    <span class="kop-logo-placeholder">LOGO</span>
                @endif
            </td>
            <td class="kop-text-cell">
                <div class="kop-title">
                    HIMPUNAN MAHASISWA JURUSAN PENDIDIKAN TEKNOLOGI DAN VOKASI<br>
                    FAKULTAS KEGURUAN DAN ILMU PENDIDIKAN<br>
                    UNIVERSITAS SULAWESI BARAT
                </div>
                <div class="kop-address">
                    JL. Prof. Dr. Baharuddin Lopa SH. Talumu, Majene, Email: himatekvafkipunsulbar@gmail.com
                </div>
            </td>
            <td class="kop-logo-cell">
                @if ($rightLogo)
                    <img src="{{ $rightLogo }}" alt="Logo HIMATEKVA" class="kop-logo">
                @else
                    <span class="kop-logo-placeholder">LOGO</span>
                @endif
            </td>
        </tr>
    </table>
    <div class="kop-divider"></div>

    <!-- Tanggal Surat -->
    <div class="date-row">
        Majene, {{ $tanggal_surat }}
    </div>

    <!-- Header Metadata -->
    <table class="meta-table">
        <tr>
            <td class="meta-label">Nomor</td>
            <td class="meta-colon">:</td>
            <td><strong>{{ $nomor }}</strong></td>
        </tr>
        <tr>
            <td class="meta-label">Lampiran</td>
            <td class="meta-colon">:</td>
            <td>{{ $lampiran ?: '-' }}</td>
        </tr>
        <tr>
            <td class="meta-label">Perihal</td>
            <td class="meta-colon">:</td>
            <td><strong>{{ $perihal }}</strong></td>
        </tr>
    </table>

    <!-- Tujuan Surat -->
    <div class="recipient">
        Kepada Yth,<br>
        <strong>{{ $kepada_yth }}</strong><br>
        Di<br>
        &nbsp;&nbsp;&nbsp;&nbsp;Tempat
    </div>

    <!-- Salam Pembuka -->
    <div class="salam">Assalamualaikum Wr. Wb.</div>

    <!-- Isi Undangan -->
    <p class="paragraph">
        Puji syukur kita panjatkan ke hadirat Allah SWT atas segala limpahan rahmat dan karunia-Nya, sehingga kita senantiasa diberikan kesehatan dan kelancaran dalam menjalankan aktivitas sehari-hari.
    </p>
    <p class="paragraph">
        Sehubungan dengan akan dilaksanakannya kegiatan <strong>{{ $nama_kegiatan }}</strong> oleh Himpunan Mahasiswa Jurusan Pendidikan Teknologi dan Vokasi (HIMATEKVA) FKIP Universitas Sulawesi Barat, maka dengan ini kami mengundang <strong>{{ $nama_diundang }}</strong> untuk berkenan hadir pada kegiatan tersebut yang insya Allah akan dilaksanakan pada:
    </p>

    <table class="schedule-table">
        <tr>
            <td class="schedule-label">Hari/Tanggal</td>
            <td class="schedule-colon">:</td>
            <td>{{ $hari_tanggal }}</td>
        </tr>
        <tr>
            <td class="schedule-label">Pukul</td>
            <td class="schedule-colon">:</td>
            <td>{{ $pukul }}</td>
        </tr>
        <tr>
            <td class="schedule-label">Tempat</td>
            <td class="schedule-colon">:</td>
            <td>{{ $tempat }}</td>
        </tr>
    </table>

    <p class="paragraph">
        Demikian surat undangan ini kami sampaikan. Besar harapan kami atas kehadiran dan partisipasi Bapak/Ibu/Saudara(i) demi kelancaran kegiatan tersebut. Atas perhatian dan kerja samanya kami ucapkan terima kasih.
    </p>

    <div class="salam" style="margin-top: 12px;">Wassalamualaikum Wr. Wb.</div>

    <!-- Blok Tanda Tangan -->
    <div class="signature-section">
        @if ($mode_ttd === 'panpel')
            <div class="sig-heading">Panitia Pelaksana</div>
            <table class="sig-table">
                <tr>
                    <td class="sig-cell">
                        <div>Ketua Panitia,</div>
                        <div class="sig-space"></div>
                        <div class="sig-name">{{ $ketua_panitia_nama }}</div>
                        <div>NIM. {{ $ketua_panitia_nim }}</div>
                    </td>
                    <td class="sig-cell">
                        <div>Sekretaris Panitia,</div>
                        <div class="sig-space"></div>
                        <div class="sig-name">{{ $sekretaris_panitia_nama }}</div>
                        <div>NIM. {{ $sekretaris_panitia_nim }}</div>
                    </td>
                </tr>
            </table>

            <div class="sig-center">
                <div>Mengetahui:</div>
                <div><strong>Ketua Umum Himpunan Mahasiswa Jurusan<br>Pendidikan Teknologi dan Vokasi</strong></div>
                <div class="sig-space">
                    @if ($stempelImg)
                        <img src="{{ $stempelImg }}" alt="Stempel" class="sig-img">
                    @endif
                    @if ($ttdImg)
                        <img src="{{ $ttdImg }}" alt="TTD Ketua Umum" class="sig-img">
                    @endif
                </div>
                <div class="sig-name">{{ $ketua_umum_nama }}</div>
                <div>NIM. {{ $ketua_umum_nim }}</div>
            </div>
        @else
            <table class="sig-table">
                <tr>
                    <td class="sig-cell">
                        <div>Ketua Umum,</div>
                        <div class="sig-space">
                            @if ($stempelImg)
                                <img src="{{ $stempelImg }}" alt="Stempel" class="sig-img">
                            @endif
                            @if ($ttdImg)
                                <img src="{{ $ttdImg }}" alt="TTD Ketua Umum" class="sig-img">
                            @endif
                        </div>
                        <div class="sig-name">{{ $ketua_umum_nama }}</div>
                        <div>NIM. {{ $ketua_umum_nim }}</div>
                    </td>
                    <td class="sig-cell">
                        <div>Sekretaris Umum,</div>
                        <div class="sig-space"></div>
                        <div class="sig-name">{{ $sekretaris_umum_nama }}</div>
                        <div>NIM. {{ $sekretaris_umum_nim }}</div>
                    </td>
                </tr>
            </table>
        @endif
    </div>
</body>
</html>
