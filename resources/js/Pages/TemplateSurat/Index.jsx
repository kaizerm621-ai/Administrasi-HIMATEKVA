import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useRef, useState } from 'react';

function formatFileSize(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function TemplateSuratIndex({ systemTemplates = [] }) {
    const [uploadingSlug, setUploadingSlug] = useState(null);
    const [copiedPlaceholder, setCopiedPlaceholder] = useState('');
    const [expandedPlaceholders, setExpandedPlaceholders] = useState({});
    const fileInputRefs = useRef({});

    const handleTemplateUpload = (tpl, event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setUploadingSlug(tpl.slug);
        router.post(
            tpl.update_url,
            { file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setUploadingSlug(null);
                    event.target.value = '';
                },
            },
        );
    };

    const copyPlaceholder = (token) => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(token);
            setCopiedPlaceholder(token);
            setTimeout(() => setCopiedPlaceholder(''), 1500);
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Template Surat & Sertifikat - HIMATEKVA" />

            <div className="space-y-6">
                <div className="app-page-header">
                    <div>
                        <h1 className="app-page-title">Template Surat &amp; Sertifikat</h1>
                        <p className="app-page-subtitle">
                            Unduh template aktif untuk diedit di Microsoft Word/Canva, lalu unggah versi baru (maks. 5 MB).
                        </p>
                    </div>
                    {copiedPlaceholder && (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            Tersalin: {copiedPlaceholder}
                        </span>
                    )}
                </div>

                <div className="app-card p-5 sm:p-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {systemTemplates.map((tpl) => {
                            const isExpanded = Boolean(expandedPlaceholders[tpl.slug]);
                            return (
                                <div
                                    key={tpl.slug}
                                    className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] motion-safe:transition-all motion-safe:duration-200 hover:border-slate-300 hover:shadow-sm"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h2 className="text-sm font-bold text-slate-900">
                                                    {tpl.name}
                                                </h2>
                                                <p className="mt-0.5 font-mono text-xs text-slate-500">
                                                    {tpl.filename}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    tpl.exists
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-amber-50 text-amber-700'
                                                }`}
                                            >
                                                {tpl.exists ? 'Aktif' : 'Belum Diunggah'}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                            <span>
                                                Diperbarui:{' '}
                                                <strong className="font-semibold text-slate-800">
                                                    {tpl.updated_at ?? '—'}
                                                </strong>
                                            </span>
                                            <span>&bull;</span>
                                            <span>
                                                Ukuran:{' '}
                                                <strong className="font-semibold tabular-nums text-slate-800">
                                                    {formatFileSize(tpl.size)}
                                                </strong>
                                            </span>
                                        </div>

                                        <div className="mt-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedPlaceholders((prev) => ({
                                                        ...prev,
                                                        [tpl.slug]: !prev[tpl.slug],
                                                    }))
                                                }
                                                className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                                            >
                                                {isExpanded
                                                    ? 'Sembunyikan Panduan Placeholder'
                                                    : `Lihat Panduan Placeholder (${tpl.placeholders.length})`}
                                            </button>

                                            {isExpanded && (
                                                <div className="mt-2 flex flex-wrap gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 p-2.5">
                                                    {tpl.placeholders.map((ph) =>
                                                        ph.startsWith('{{') ? (
                                                            <button
                                                                key={ph}
                                                                type="button"
                                                                onClick={() => copyPlaceholder(ph)}
                                                                title="Klik untuk menyalin placeholder"
                                                                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                                                            >
                                                                {ph}
                                                            </button>
                                                        ) : (
                                                            <span key={ph} className="text-xs text-slate-600">
                                                                {ph}
                                                            </span>
                                                        ),
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                                        {tpl.exists && (
                                            <a
                                                href={tpl.download_url}
                                                className="inline-flex flex-1 items-center justify-center rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                            >
                                                Unduh Template
                                            </a>
                                        )}
                                        <input
                                            type="file"
                                            accept={tpl.type === 'image' ? '.png,.jpg,.jpeg' : '.docx'}
                                            ref={(el) => {
                                                fileInputRefs.current[tpl.slug] = el;
                                            }}
                                            onChange={(e) => handleTemplateUpload(tpl, e)}
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            disabled={uploadingSlug === tpl.slug}
                                            onClick={() => fileInputRefs.current[tpl.slug]?.click()}
                                            className="inline-flex flex-1 items-center justify-center rounded-[10px] bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-60"
                                        >
                                            {uploadingSlug === tpl.slug
                                                ? 'Mengunggah...'
                                                : 'Ganti / Unggah Baru'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
