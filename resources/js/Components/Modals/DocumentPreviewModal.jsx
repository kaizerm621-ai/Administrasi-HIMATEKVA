import { useEffect, useMemo, useRef, useState } from 'react';

const KLASIFIKASI_LABELS = {
    umum: 'Umum',
    unit: 'Unit',
    keuangan: 'Keuangan',
    terbatas: 'Terbatas',
};

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
const SHEET_EXTENSIONS = new Set(['xlsx', 'csv']);
const TEXT_EXTENSIONS = new Set(['txt', 'json']);

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function formatSize(bytes) {
    if (!bytes && bytes !== 0) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function resolveExtension(item, displayFileName) {
    const rawExt = String(item?.berkas_ext ?? '').trim().toLowerCase().replace(/^\./, '');
    if (rawExt) return rawExt;

    const candidates = [item?.berkas, item?.nama_asli, displayFileName, item?.preview_url];
    for (const candidate of candidates) {
        if (!candidate) continue;
        const clean = String(candidate).split('?')[0].split('#')[0];
        const parts = clean.split('.');
        if (parts.length > 1) {
            return parts.pop().toLowerCase();
        }
    }
    return '';
}

export default function DocumentPreviewModal({ open, onClose, item }) {
    const docxContainerRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [sheets, setSheets] = useState([]);
    const [activeSheetIdx, setActiveSheetIdx] = useState(0);
    const [textContent, setTextContent] = useState('');

    const displayFileName = item ? item.berkas || item.nama_asli || item.nomor || item.perihal : '';
    const ext = useMemo(() => resolveExtension(item, displayFileName), [item, displayFileName]);

    const previewKind = useMemo(() => {
        if (!item?.has_file || !item?.preview_url) return 'fallback';
        if (ext === 'pdf') return 'pdf';
        if (IMAGE_EXTENSIONS.has(ext)) return 'image';
        if (ext === 'docx') return 'docx';
        if (SHEET_EXTENSIONS.has(ext)) return 'sheet';
        if (TEXT_EXTENSIONS.has(ext)) return 'text';
        return 'fallback';
    }, [item, ext]);

    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose?.();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    useEffect(() => {
        if (!open || !item) return undefined;

        setErrorMsg('');
        setSheets([]);
        setActiveSheetIdx(0);
        setTextContent('');

        if (!['docx', 'sheet', 'text'].includes(previewKind)) {
            setLoading(false);
            return undefined;
        }

        const controller = new AbortController();
        setLoading(true);

        (async () => {
            try {
                const res = await fetch(item.preview_url, {
                    credentials: 'same-origin',
                    signal: controller.signal,
                });
                if (!res.ok) {
                    throw new Error(`Gagal memuat berkas (HTTP ${res.status})`);
                }

                if (previewKind === 'docx') {
                    const [buffer, { renderAsync }] = await Promise.all([
                        res.arrayBuffer(),
                        import('docx-preview'),
                    ]);
                    if (controller.signal.aborted) return;
                    if (docxContainerRef.current) {
                        docxContainerRef.current.innerHTML = '';
                        await renderAsync(buffer, docxContainerRef.current, undefined, {
                            className: 'docx-viewer',
                            inWrapper: true,
                            ignoreWidth: false,
                            ignoreHeight: false,
                        });
                    }
                } else if (previewKind === 'sheet') {
                    const [buffer, XLSX] = await Promise.all([
                        res.arrayBuffer(),
                        import('xlsx'),
                    ]);
                    if (controller.signal.aborted) return;
                    const workbook = XLSX.read(buffer, { type: 'array' });
                    const parsedSheets = workbook.SheetNames.map((name) => {
                        const sheet = workbook.Sheets[name];
                        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
                        return { name, rows };
                    });
                    setSheets(parsedSheets);
                } else if (previewKind === 'text') {
                    const rawText = await res.text();
                    if (controller.signal.aborted) return;
                    if (ext === 'json') {
                        try {
                            setTextContent(JSON.stringify(JSON.parse(rawText), null, 2));
                        } catch {
                            setTextContent(rawText);
                        }
                    } else {
                        setTextContent(rawText);
                    }
                }
            } catch (err) {
                if (err?.name !== 'AbortError') {
                    setErrorMsg(err?.message || 'Berkas gagal dimuat untuk pratinjau.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        })();

        return () => controller.abort();
    }, [open, item, previewKind, ext]);

    if (!open || !item) return null;

    const klasifikasiLabel =
        KLASIFIKASI_LABELS[item.klasifikasi] ?? item.klasifikasi ?? 'Umum';
    const sizeText = formatSize(item.berkas_ukuran);
    const pdfSrc =
        previewKind === 'pdf'
            ? `${item.preview_url}${item.preview_url.includes('#') ? '' : '#toolbar=0&navpanes=0&view=FitH'}`
            : null;
    const activeSheet = sheets[activeSheetIdx] ?? null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm motion-safe:animate-[modal-pop_150ms_ease-out]"
            role="dialog"
            aria-modal="true"
            aria-label={`Pratinjau ${displayFileName}`}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose?.();
            }}
        >
            {/* Floating Top Bar (Title Left, Pop-out + Unduh + Close Right, above document area) */}
            <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
                <div className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-xl bg-black/50 px-3.5 py-2 text-white backdrop-blur-md ring-1 ring-white/10">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h3 className="truncate font-sans text-xs font-bold text-white sm:text-sm">
                                {displayFileName}
                            </h3>
                            <span className="hidden rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30 sm:inline-flex">
                                Audit Aktif
                            </span>
                        </div>
                        <p className="truncate text-[11px] text-slate-300">
                            {item.periode ?? '—'} &bull; {klasifikasiLabel} &bull;{' '}
                            {formatDate(item.tanggal)}
                            {sizeText ? ` (${sizeText})` : ''}
                        </p>
                    </div>
                </div>

                <div className="pointer-events-auto flex shrink-0 items-center gap-2">
                    {item.has_file && item.preview_url && (
                        <a
                            href={item.preview_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Pop-out (Buka di tab baru)"
                            aria-label="Pop-out (Buka di tab baru)"
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-black/50 px-3 text-xs font-semibold text-white backdrop-blur-md ring-1 ring-white/15 transition hover:bg-white/20"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6m4-3h6v6m-11 5L21 3" />
                            </svg>
                            <span className="hidden sm:inline">Pop-out</span>
                        </a>
                    )}
                    {item.download_url && (
                        <a
                            href={item.download_url}
                            title="Unduh Berkas"
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-500"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            <span className="hidden sm:inline">Unduh</span>
                        </a>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        title="Tutup (Esc)"
                        aria-label="Tutup pratinjau"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-black/50 text-white backdrop-blur-md ring-1 ring-white/15 transition hover:bg-white/20"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Centered Document Stage */}
            <div
                className="mt-14 flex h-[calc(100vh-5.5rem)] w-full max-w-5xl items-center justify-center overflow-hidden"
                onClick={(e) => {
                    if (e.target === e.currentTarget) onClose?.();
                }}
            >
                {previewKind === 'pdf' && (
                    <div className="h-full w-full max-w-4xl">
                        <iframe
                            src={pdfSrc}
                            title={displayFileName}
                            className="h-full w-full rounded-xl bg-white shadow-2xl"
                        />
                    </div>
                )}

                {previewKind === 'image' && (
                    <img
                        src={item.preview_url}
                        alt={displayFileName}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
                    />
                )}

                {previewKind === 'docx' && (
                    <div className="relative h-full w-full max-w-4xl overflow-y-auto rounded-xl bg-white p-4 text-slate-900 shadow-2xl sm:p-8">
                        {loading && (
                            <div className="flex h-full items-center justify-center text-sm font-medium text-slate-500">
                                Memuat pratinjau dokumen Word...
                            </div>
                        )}
                        {!loading && errorMsg && (
                            <div className="flex h-full flex-col items-center justify-center text-center">
                                <p className="text-sm font-bold text-rose-600">{errorMsg}</p>
                                {item.download_url && (
                                    <a href={item.download_url} className="mt-4 app-btn-primary">
                                        Unduh Berkas
                                    </a>
                                )}
                            </div>
                        )}
                        <div ref={docxContainerRef} className={loading || errorMsg ? 'hidden' : 'min-h-full'} />
                    </div>
                )}

                {previewKind === 'sheet' && (
                    <div className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white text-slate-900 shadow-2xl">
                        {sheets.length > 1 && (
                            <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                                {sheets.map((sheet, idx) => (
                                    <button
                                        key={sheet.name}
                                        type="button"
                                        onClick={() => setActiveSheetIdx(idx)}
                                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                                            idx === activeSheetIdx
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-white text-slate-600 hover:bg-slate-100'
                                        }`}
                                    >
                                        {sheet.name}
                                    </button>
                                ))}
                            </div>
                        )}
                        <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-5">
                            {loading ? (
                                <div className="py-16 text-center text-sm font-medium text-slate-500">
                                    Memuat pratinjau spreadsheet...
                                </div>
                            ) : errorMsg ? (
                                <div className="py-16 text-center">
                                    <p className="text-sm font-bold text-rose-600">{errorMsg}</p>
                                    {item.download_url && (
                                        <a href={item.download_url} className="mt-4 inline-flex app-btn-primary">
                                            Unduh Berkas
                                        </a>
                                    )}
                                </div>
                            ) : !activeSheet || activeSheet.rows.length === 0 ? (
                                <div className="py-16 text-center text-xs text-slate-500">
                                    Lembar kerja kosong.
                                </div>
                            ) : (
                                <table className="w-full border-collapse text-left text-xs text-slate-700">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-800">
                                            {activeSheet.rows[0].map((cell, cIdx) => (
                                                <th
                                                    key={cIdx}
                                                    className="whitespace-nowrap border border-slate-200/80 px-3 py-2"
                                                >
                                                    {String(cell ?? '')}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activeSheet.rows.slice(1).map((row, rIdx) => (
                                            <tr key={rIdx} className="hover:bg-slate-50/70">
                                                {activeSheet.rows[0].map((_, cIdx) => (
                                                    <td
                                                        key={cIdx}
                                                        className="whitespace-nowrap border border-slate-200/70 px-3 py-1.5"
                                                    >
                                                        {String(row[cIdx] ?? '')}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {previewKind === 'text' && (
                    <div className="max-h-full w-full max-w-4xl overflow-auto rounded-xl bg-white p-5 text-slate-800 shadow-2xl sm:p-6">
                        {loading ? (
                            <div className="py-12 text-center text-sm font-medium text-slate-500">
                                Memuat isi berkas teks...
                            </div>
                        ) : errorMsg ? (
                            <div className="py-12 text-center">
                                <p className="text-sm font-bold text-rose-600">{errorMsg}</p>
                            </div>
                        ) : (
                            <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-800">
                                {textContent}
                            </pre>
                        )}
                    </div>
                )}

                {previewKind === 'fallback' && (
                    <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center text-slate-900 shadow-2xl">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <p className="mt-4 break-all font-sans text-sm font-bold text-slate-900">
                            {displayFileName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {ext ? `Format .${ext.toUpperCase()}` : 'Format berkas'}
                            {sizeText ? ` • ${sizeText}` : ''}
                        </p>
                        <p className="mt-3 text-xs leading-relaxed text-slate-600">
                            {item.has_file
                                ? 'Pratinjau langsung belum didukung untuk format berkas ini. Silakan unduh berkas untuk membukanya.'
                                : 'Berkas fisik belum tersedia di penyimpanan privat.'}
                        </p>
                        <div className="mt-5 flex items-center justify-center gap-2.5">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Tutup
                            </button>
                            {item.has_file && item.download_url && (
                                <a href={item.download_url} className="app-btn-primary">
                                    Unduh Berkas
                                </a>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
