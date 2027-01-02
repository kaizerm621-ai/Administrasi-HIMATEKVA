<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>500 — Gangguan Server | Administrasi HIMATEKVA</title>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.bunny.net" crossorigin />
        <link
            href="https://fonts.bunny.net/css?family=inter:400,500,600,700&display=swap"
            rel="stylesheet"
        />
        <style>
            *,
            *::before,
            *::after {
                box-sizing: border-box;
            }
            body {
                margin: 0;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 24px;
                font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
                background: radial-gradient(circle at top right, rgba(59, 130, 246, 0.14), transparent 45%),
                    radial-gradient(circle at bottom left, rgba(234, 179, 8, 0.08), transparent 40%),
                    #07122e;
                color: #f8fafc;
            }
            .card {
                width: 100%;
                max-width: 480px;
                border-radius: 16px;
                border: 1px solid rgba(255, 255, 255, 0.12);
                background: rgba(12, 29, 70, 0.88);
                padding: 32px;
                box-shadow: 0 24px 60px -24px rgba(0, 0, 0, 0.65);
                backdrop-filter: blur(12px);
            }
            .badge {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 4px 12px;
                border-radius: 9999px;
                font-size: 12px;
                font-weight: 600;
                background: rgba(234, 179, 8, 0.15);
                color: #fde047;
                border: 1px solid rgba(234, 179, 8, 0.35);
            }
            .dot {
                width: 7px;
                height: 7px;
                border-radius: 9999px;
                background: #eab308;
            }
            h1 {
                margin: 18px 0 10px;
                font-size: 24px;
                line-height: 1.3;
                font-weight: 700;
                letter-spacing: -0.02em;
            }
            p {
                margin: 0 0 24px;
                font-size: 14px;
                line-height: 1.6;
                color: #cbd5e1;
            }
            .actions {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
            }
            .btn-primary {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 10px 18px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 600;
                text-decoration: none;
                background: #3b82f6;
                color: #ffffff;
                transition: background 150ms ease;
            }
            .btn-primary:hover {
                background: #2563eb;
            }
            .btn-secondary {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 10px 18px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 600;
                text-decoration: none;
                background: rgba(255, 255, 255, 0.06);
                color: #e2e8f0;
                border: 1px solid rgba(255, 255, 255, 0.16);
                transition: background 150ms ease;
            }
            .btn-secondary:hover {
                background: rgba(255, 255, 255, 0.12);
            }
            .debug-box {
                margin: 0 0 22px;
                padding: 12px 14px;
                border-radius: 10px;
                border: 1px solid rgba(248, 113, 113, 0.35);
                background: rgba(127, 29, 29, 0.25);
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-size: 12px;
                line-height: 1.5;
                color: #fecaca;
                word-break: break-word;
            }
        </style>
    </head>
    <body>
        <main class="card">
            <div class="badge">
                <span class="dot" aria-hidden="true"></span>
                <span>Galat 500 · Administrasi HIMATEKVA</span>
            </div>
            <h1>Terjadi Gangguan pada Server</h1>
            <p>
                Sistem sedang mengalami kendala teknis sementara. Silakan muat ulang halaman beberapa saat lagi atau kembali ke Beranda.
            </p>
            @if (config('app.debug') && isset($exception))
                <div class="debug-box">
                    <div><strong>Error:</strong> {{ $exception->getMessage() ?: get_class($exception) }}</div>
                    <div style="margin-top: 6px; opacity: 0.9;">
                        <strong>Lokasi:</strong> {{ $exception->getFile() }}:{{ $exception->getLine() }}
                    </div>
                </div>
            @endif
            <div class="actions">
                <a href="{{ url('/') }}" class="btn-primary">Kembali ke Beranda</a>
                <a href="{{ url('/dashboard') }}" class="btn-secondary">Buka Dashboard</a>
            </div>
        </main>
    </body>
</html>
