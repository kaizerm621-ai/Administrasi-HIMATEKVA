import AutoInvitationModal from '@/Components/Modals/AutoInvitationModal';
import CalendarActionMenu from '@/Components/CalendarActionMenu';
import CopyButton from '@/Components/CopyButton';
import DeleteConfirmModal from '@/Components/Modals/DeleteConfirmModal';
import LetterActionModal from '@/Components/Modals/LetterActionModal';
import StatusBadge from '@/Components/StatusBadge';
import UploadFinalModal from '@/Components/Modals/UploadFinalModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';

const DocumentPreviewModal = lazy(() => import('@/Components/Modals/DocumentPreviewModal'));

const TABS = [
    { key: 'surat_keluar', label: 'Surat Keluar' },
    { key: 'permintaan', label: 'Permintaan Surat' },
    { key: 'surat_masuk', label: 'Surat Masuk' },
    { key: 'templat', label: 'Templat DOCX' },
];

const LETTER_STATUSES = ['Draf', 'Diajukan', 'Perlu Revisi', 'Bernomor', 'Diarsipkan', 'Dibatalkan'];

const STATUS_BADGE_STYLES = {
    Draf: 'bg-slate-100 text-slate-600 border-slate-200/80',
    Diajukan: 'bg-amber-50 text-amber-700 border-amber-200/80',
    'Perlu Revisi': 'bg-rose-50 text-rose-700 border-rose-200/80',
    Bernomor: 'bg-sky-50 text-sky-700 border-sky-200/80',
    Diarsipkan: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    Dibatalkan: 'bg-slate-100 text-slate-600 border-slate-200/80',
};

const REQUEST_STATUS_STYLES = {
    diajukan: 'bg-amber-50 text-amber-700 border-amber-200/80',
    diterima: 'bg-sky-50 text-sky-700 border-sky-200/80',
    dikembalikan: 'bg-rose-50 text-rose-700 border-rose-200/80',
    diproses: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
};

const CATEGORY_BADGE_STYLES = {
    A: 'bg-blue-50 text-blue-700 border-blue-200/70',
    B: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    C: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    D: 'bg-amber-50 text-amber-700 border-amber-200/70',
    E: 'bg-violet-50 text-violet-700 border-violet-200/70',
};

const CATEGORY_TOOLTIPS = {
    A: 'A = Surat Internal',
    B: 'B = Surat Eksternal',
    C: 'C = Surat Tugas / Mandat',
    D: 'D = Sertifikat',
    E: 'E = Keputusan / Lainnya',
};

function CategoryBadgeWithTooltip({ code, className = '' }) {
    const tooltip = CATEGORY_TOOLTIPS[code] ?? null;
    const style = CATEGORY_BADGE_STYLES[code] ?? 'bg-slate-100 text-slate-700 border-slate-200';

    return (
        <span
            title={tooltip ?? undefined}
            aria-label={tooltip ?? code ?? '—'}
            className={`group/badge relative inline-flex items-center justify-center border ${style} ${className}`}
        >
            <span>{code ?? '—'}</span>
            {tooltip && (
                <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover/badge:opacity-100"
                >
                    {tooltip}
                </span>
            )}
        </span>
    );
}

const FOLDER_CATEGORIES = [
    { kode: 'A', nama: 'Internal', deskripsi: 'Undangan, pemberitahuan & rapat' },
    { kode: 'B', nama: 'Eksternal', deskripsi: 'Permohonan, peminjaman & kerja sama' },
    { kode: 'C', nama: 'Tugas/Mandat', deskripsi: 'Surat tugas & mandat delegasi' },
    { kode: 'D', nama: 'Sertifikat', deskripsi: 'Sertifikat kegiatan organisasi' },
    { kode: 'E', nama: 'Keputusan', deskripsi: 'SK kepengurusan & kepanitiaan' },
];

const WORKFLOW_STEPS = [
    'Draf',
    'Periksa Sek. Umum',
    'Nomor Terbit',
    'Pemeriksaan Sek. Umum',
    'TTD & Stempel',
    'Berkas Final / Diarsipkan',
];

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatSize(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Icon({ name, className = 'h-4 w-4' }) {
    const paths = {
        search: 'M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z',
        download: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
        eye: 'M15 12a3 3 0 11-6 0 3 3 0 016 0zm7 0c0 3.5-3.05 6.5-9 6.5S3 15.5 3 12s3.05-6.5 9-6.5 9 3 9 6.5z',
        upload: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
        alert: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
        close: 'M6 18L18 6M6 6l12 12',
        check: 'M5 13l4 4L19 7',
        doc: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
        clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
        shield: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
    };

    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={paths[name] ?? paths.doc} />
        </svg>
    );
}

function Badge(props) {
    return <StatusBadge {...props} />;
}

function EmptyState({ title, description, icon = 'doc', action }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
                <Icon name={icon} className="h-5 w-5" />
            </div>
            <p className="mt-3 text-xs font-bold text-slate-700">{title}</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">{description}</p>
            {action}
        </div>
    );
}

function Modal({ open, onClose, title, subtitle, children, width = 'max-w-lg' }) {
    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
            <div
                className={`relative max-h-[90dvh] w-full overflow-y-auto ${width} app-card p-4 shadow-[0_24px_60px_-24px_rgba(15,35,87,0.45)] sm:p-6`}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                        {subtitle && <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Tutup"
                    >
                        <Icon name="close" className="h-4 w-4" />
                    </button>
                </div>
                <div className="mt-5">{children}</div>
            </div>
        </div>
    );
}

function Field({ label, error, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
            {children}
            {error && <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span>}
        </label>
    );
}

const INPUT_CLASS =
    'app-input-compact';

function WorkflowStepper({ currentStep, status }) {
    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900">Progres Alur Kerja</h3>
                {status === 'Dibatalkan' && (
                    <Badge className="bg-rose-50 text-rose-700 border-rose-200/80">Dibatalkan</Badge>
                )}
            </div>

            <div className="mt-3 space-y-0">
                {WORKFLOW_STEPS.map((label, index) => {
                    const isDone = currentStep > index;
                    const isCurrent = currentStep === index;
                    const isCancelled = currentStep === -1;

                    return (
                        <div key={label} className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <div
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                                        isDone
                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                                            : isCurrent && !isCancelled
                                              ? 'app-tab-active'
                                              : 'border-slate-200 bg-slate-50 text-slate-400'
                                    }`}
                                >
                                    {isDone ? <Icon name="check" className="h-3 w-3" /> : index + 1}
                                </div>
                                {index < WORKFLOW_STEPS.length - 1 && (
                                    <div
                                        className={`h-7 w-px ${isDone ? 'bg-emerald-200' : 'bg-slate-200'}`}
                                    />
                                )}
                            </div>
                            <div className="pb-3">
                                <p
                                    className={`text-xs font-semibold leading-6 ${
                                        isCurrent && !isCancelled
                                            ? 'text-blue-700'
                                            : isDone
                                              ? 'text-slate-800'
                                              : 'text-slate-400'
                                    }`}
                                >
                                    {label}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function Persuratan({
    letters = [],
    letterRequests = [],
    incomingLetters = [],
    templates = [],
    numberSequences = [],
    activeYear = new Date().getFullYear(),
    categories = [],
    units = [],
    periods = [],
    auditLogs = [],
    canManage = false,
    selectedLetterId = null,
    activeFolderKode = null,
}) {
    const { auth } = usePage().props;
    const role = auth?.assignment?.peran ?? null;
    const isKetua = !canManage && role === 'ketua';
    const isPanitia = !canManage && role === 'sekretaris_panitia';
    const canGenerate = canManage || isPanitia;
    const visibleTabs = useMemo(() => {
        if (canManage) return TABS;
        if (isKetua) return TABS.filter((tab) => tab.key !== 'permintaan');
        return TABS.filter((tab) => tab.key !== 'surat_masuk');
    }, [canManage, isKetua]);

    const initialParams =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const initialKodeParam = initialParams?.get('kode')?.toUpperCase() ?? null;
    const initialStatusParam = initialParams?.get('status') ?? null;
    const initialAksiParam = initialParams?.get('aksi') ?? null;
    const isDedicatedFolderPage = Boolean(activeFolderKode);
    const validKode = activeFolderKode
        ? activeFolderKode
        : ['A', 'B', 'C', 'D', 'E'].includes(initialKodeParam)
          ? initialKodeParam
          : initialKodeParam === 'ALL' || initialStatusParam
            ? 'ALL'
            : null;

    const [activeTab, setActiveTab] = useState(
        !isDedicatedFolderPage && initialAksiParam === 'buat-permintaan' && !isKetua
            ? 'permintaan'
            : 'surat_keluar',
    );
    const [selectedKode, setSelectedKode] = useState(validKode);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState(
        initialStatusParam && LETTER_STATUSES.includes(initialStatusParam)
            ? initialStatusParam
            : 'Semua Status',
    );

    useEffect(() => {
        setSelectedKode(validKode);
    }, [activeFolderKode]);
    const [selectedId, setSelectedId] = useState(selectedLetterId);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showFinalModal, setShowFinalModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [returningRequest, setReturningRequest] = useState(null);
    const [previewItem, setPreviewItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [showAutoInvitationModal, setShowAutoInvitationModal] = useState(false);
    const [isDraggingDraft, setIsDraggingDraft] = useState(false);
    const [isDraggingIncoming, setIsDraggingIncoming] = useState(false);

    const todayString = new Date().toISOString().slice(0, 10);
    const activePeriodName =
        periods.find((period) => period.status === 'aktif')?.nama ?? '2026/2027';

    useEffect(() => {
        setSelectedId(selectedLetterId);
    }, [selectedLetterId]);

    useEffect(() => {
        if (selectedId && !letters.some((letter) => letter.id === selectedId)) {
            setSelectedId(letters[0]?.id ?? null);
        }
    }, [letters, selectedId]);

    const detailRef = useRef(null);

    const selectedLetter = useMemo(
        () => letters.find((letter) => letter.id === selectedId) ?? null,
        [letters, selectedId],
    );

    const handleSelectLetter = (letterId) => {
        setSelectedId(letterId);
        if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1279px)').matches) {
            requestAnimationFrame(() => {
                detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
    };

    const filteredLetters = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return letters.filter((letter) => {
            if (selectedKode && selectedKode !== 'ALL' && letter.kode !== selectedKode) return false;
            if (statusFilter !== 'Semua Status' && letter.status !== statusFilter) return false;
            if (!q) return true;
            return [letter.perihal, letter.nomor, letter.kode, letter.penerima, letter.unit_pengaju]
                .filter(Boolean)
                .some((value) => value.toLowerCase().includes(q));
        });
    }, [letters, selectedKode, searchQuery, statusFilter]);

    const selectFolder = (kode) => {
        setSelectedKode(kode);
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            if (kode) {
                url.searchParams.set('kode', kode);
            } else {
                url.searchParams.delete('kode');
            }
            window.history.replaceState({}, '', url.toString());
        }
        if (kode) {
            const firstMatch =
                kode === 'ALL'
                    ? letters[0]
                    : letters.find((letter) => letter.kode === kode);
            setSelectedId(firstMatch?.id ?? null);
        }
    };

    const folderCards = useMemo(() => {
        const seqMap = new Map(
            numberSequences.map((seq) => [seq.kode_jenis, seq]),
        );
        return FOLDER_CATEGORIES.map((folder) => {
            const count = letters.filter((letter) => letter.kode === folder.kode).length;
            const seq = seqMap.get(folder.kode);
            const lastNumber = `${folder.kode}.${String(seq?.urutan_terakhir ?? 0).padStart(3, '0')}`;
            return {
                ...folder,
                count,
                lastNumber,
            };
        });
    }, [letters, numberSequences]);

    const historyTimeline = useMemo(() => {
        if (!selectedLetter) return [];
        const fileEntries = (selectedLetter.files ?? []).map((file) => ({
            key: `file-${file.id}`,
            created_at: file.created_at,
            file,
        }));
        const statusEntries = (selectedLetter.status_history ?? []).map((history) => ({
            key: `history-${history.id}`,
            created_at: history.waktu,
            history,
        }));

        return [...fileEntries, ...statusEntries].sort(
            (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
        );
    }, [selectedLetter]);

    const activeCategoryId =
        categories.find((c) => c.kode === activeFolderKode)?.id ?? categories[0]?.id ?? '';

    const requestForm = useForm({
        unit_id: units[0]?.id ?? '',
        category_id: activeCategoryId,
        perihal: '',
        tujuan: '',
        waktu_tempat: '',
        tenggat: '',
        isian: '',
    });

    const finalForm = useForm({ berkas: null, catatan: '' });
    const cancelForm = useForm({ alasan: '' });
    const returnForm = useForm({ status: 'dikembalikan', catatan_pengembalian: '' });

    const inlineRequestForm = useForm({
        jalur: 'himpunan',
        category_id: categories[0]?.id ?? '',
        nama_kegiatan: '',
        tenggat: '',
        tujuan: '',
        perihal: '',
        draft_file: null,
    });

    const incomingForm = useForm({
        nomor_asal: '',
        pengirim: '',
        tanggal_terima: todayString,
        perihal: '',
        event_date: '',
        event_time: '',
        event_location: '',
        file: null,
    });

    const templateForm = useForm({
        category_id: categories[0]?.id ?? '',
        nama: '',
        file: null,
    });

    const submitInlineRequest = (event) => {
        event.preventDefault();
        inlineRequestForm.post(route('persuratan.requests.store'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                inlineRequestForm.reset();
                inlineRequestForm.setData({
                    jalur: 'himpunan',
                    category_id: categories[0]?.id ?? '',
                    nama_kegiatan: '',
                    tenggat: '',
                    tujuan: '',
                    perihal: '',
                    draft_file: null,
                });
            },
        });
    };

    const submitIncomingLetter = (event) => {
        event.preventDefault();
        incomingForm.post(route('persuratan.incoming.store'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                incomingForm.reset();
                incomingForm.setData('tanggal_terima', todayString);
            },
        });
    };

    const submitTemplate = (event) => {
        event.preventDefault();
        templateForm.post(route('persuratan.templates.store'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                templateForm.reset();
                templateForm.setData('category_id', categories[0]?.id ?? '');
                setShowTemplateModal(false);
            },
        });
    };

    const submitRequest = (event) => {
        event.preventDefault();
        requestForm.post(route('persuratan.requests.store'), {
            preserveScroll: true,
            onSuccess: () => {
                requestForm.reset();
                requestForm.setData({
                    unit_id: units[0]?.id ?? '',
                    category_id: categories[0]?.id ?? '',
                });
                setShowRequestModal(false);
                setActiveTab('permintaan');
            },
        });
    };

    const submitFinalFile = (event) => {
        event.preventDefault();
        finalForm.post(route('persuratan.letters.upload-final', selectedLetter.id), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                finalForm.reset();
                setShowFinalModal(false);
            },
        });
    };

    const submitCancel = (event) => {
        event.preventDefault();
        cancelForm.post(route('persuratan.letters.cancel', selectedLetter.id), {
            preserveScroll: true,
            onSuccess: () => {
                cancelForm.reset();
                setShowCancelModal(false);
            },
        });
    };

    const runAction = (url, options = {}) => {
        router.post(url, {}, { preserveScroll: true, ...options });
    };

    const patchRequestStatus = (letterRequestId, status) => {
        router.patch(
            route('persuratan.requests.update-status', letterRequestId),
            { status },
            { preserveScroll: true },
        );
    };

    const returnRequest = (letterRequest) => {
        returnForm.setData({ status: 'dikembalikan', catatan_pengembalian: '' });
        returnForm.clearErrors();
        setReturningRequest(letterRequest);
    };

    const submitReturnRequest = (event) => {
        event.preventDefault();
        if (!returningRequest) return;
        returnForm.patch(route('persuratan.requests.update-status', returningRequest.id), {
            preserveScroll: true,
            onSuccess: () => {
                returnForm.reset();
                setReturningRequest(null);
            },
        });
    };

    const tabCounts = {
        surat_keluar: letters.length,
        permintaan: letterRequests.length,
        surat_masuk: incomingLetters.length,
        templat: templates.length,
    };

    const activeFolderMeta =
        activeFolderKode && activeFolderKode !== 'ALL'
            ? folderCards.find((f) => f.kode === activeFolderKode)
            : null;

    return (
        <AuthenticatedLayout>
            <Head
                title={
                    isDedicatedFolderPage
                        ? `${activeFolderMeta ? `${activeFolderMeta.kode} · ${activeFolderMeta.nama}` : 'Semua Surat'} - Persuratan`
                        : 'Persuratan - HIMATEKVA'
                }
            />

            {isDedicatedFolderPage && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <Link
                        href={route('persuratan.index')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        <span>&larr;</span>
                        <span>Semua Folder</span>
                    </Link>
                    <span>/</span>
                    <Link href={route('persuratan.index')} className="hover:text-slate-700">
                        Persuratan
                    </Link>
                    <span>/</span>
                    <span className="font-semibold text-slate-800">
                        {activeFolderMeta
                            ? `${activeFolderMeta.kode} · ${activeFolderMeta.nama}`
                            : 'Semua Surat'}
                    </span>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 lg:flex-row lg:items-end lg:justify-between">
                {isDedicatedFolderPage ? (
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <span
                            className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-base font-extrabold ${
                                activeFolderMeta
                                    ? CATEGORY_BADGE_STYLES[activeFolderMeta.kode] ??
                                      'bg-slate-100 text-slate-700 border-slate-200'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                        >
                            {activeFolderMeta ? activeFolderMeta.kode : <Icon name="doc" className="h-5 w-5" />}
                        </span>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="app-page-title">
                                    {activeFolderMeta
                                        ? `${activeFolderMeta.kode} · ${activeFolderMeta.nama}`
                                        : 'Semua Surat Keluar'}
                                </h1>
                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-sans text-xs font-bold tabular-nums text-slate-700">
                                    {letters.length} surat
                                </span>
                                {activeFolderMeta && (
                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                                        Terakhir: {activeFolderMeta.lastNumber}
                                    </span>
                                )}
                            </div>
                            <p className="app-page-subtitle whitespace-normal">
                                {activeFolderMeta
                                    ? activeFolderMeta.deskripsi
                                    : 'Seluruh surat keluar lintas kategori pada periode aktif'}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="min-w-0 flex-1">
                        <h1 className="app-page-title">Persuratan</h1>
                        <p className="app-page-subtitle whitespace-normal">
                            Pengajuan, penomoran otomatis, dan penelusuran alur surat keluar &bull;{' '}
                            {periods.find((period) => period.status === 'aktif')?.nama ?? 'Tanpa periode aktif'}
                        </p>
                    </div>
                )}

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center lg:shrink-0 lg:justify-end">
                    {!isDedicatedFolderPage && activeTab === 'surat_keluar' && (
                        <Link
                            href={route('persuratan.folder', 'ALL')}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:w-auto"
                        >
                            <Icon name="doc" className="h-4 w-4" />
                            <span>Semua Surat ({letters.length})</span>
                        </Link>
                    )}

                    {canGenerate && (
                        <Link
                            href={route('persuratan.letters.create-invitation', {
                                kode: activeFolderKode || selectedKode || 'A',
                            })}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 sm:w-auto"
                        >
                            <Icon name="doc" className="h-4 w-4" />
                            <span>+ Buat Surat Otomatis</span>
                        </Link>
                    )}

                    {!isKetua && (
                        <button
                            type="button"
                            onClick={() => {
                                if (activeCategoryId) {
                                    requestForm.setData('category_id', activeCategoryId);
                                }
                                setShowRequestModal(true);
                            }}
                            className="app-btn-primary w-full sm:w-auto"
                        >
                            + Buat Permintaan
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs (hanya di halaman induk Persuratan) */}
            {!isDedicatedFolderPage && (
                <div className="border-b border-slate-200/80 pb-4">
                    <div className="flex w-full min-w-0 flex-wrap items-center gap-1.5 app-card p-1.5">
                        {visibleTabs.map((tab) => {
                            const isTabActive = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`relative inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs transition-colors duration-150 ${
                                        isTabActive
                                            ? 'font-semibold text-white'
                                            : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    {isTabActive && (
                                        <motion.span
                                            layoutId="persuratan-tab-indicator"
                                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                            className="absolute inset-0 rounded-lg bg-[#2563EB] shadow-[0_8px_18px_-10px_rgba(37,99,235,0.65)]"
                                        />
                                    )}
                                    <span className="relative z-10">{tab.label}</span>
                                    <span
                                        className={`relative z-10 rounded-full px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                                            isTabActive
                                                ? 'bg-white/20 text-white'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}
                                    >
                                        {tabCounts[tab.key] ?? 0}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Strip Nomor Terakhir (konsisten untuk tab Surat Keluar & Permintaan Surat) */}
            {!isDedicatedFolderPage && (activeTab === 'surat_keluar' || activeTab === 'permintaan') && (
                <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                        <span className="text-xs font-semibold text-slate-700">
                            Nomor Terakhir ({activeYear}):
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                            {['A', 'B', 'C', 'D', 'E'].map((kode) => {
                                const seq = numberSequences.find((s) => s.kode_jenis === kode);
                                const shortNames = {
                                    A: 'Internal',
                                    B: 'Eksternal',
                                    C: 'Tugas',
                                    D: 'Sertifikat',
                                    E: 'SK',
                                };
                                const num = String(seq?.urutan_terakhir ?? 0).padStart(3, '0');
                                return (
                                    <div
                                        key={kode}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                                    >
                                        <span className="font-mono font-bold tabular-nums text-blue-600">
                                            {kode}.{num}
                                        </span>
                                        <span className="text-slate-600">{shortNames[kode]}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <Link
                        href={route('laporan.index')}
                        className="w-full shrink-0 text-xs font-semibold text-blue-600 transition hover:text-blue-700 sm:w-auto"
                    >
                        Lihat Buku Agenda &rarr;
                    </Link>
                </div>
            )}

            {/* Surat Keluar: Folder View (Halaman Induk) */}
            {activeTab === 'surat_keluar' && !selectedKode && !isDedicatedFolderPage && (
                <div className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Folder Kategori Surat (A–E)
                            </h2>
                            <p className="text-xs text-slate-500">
                                Pilih kategori untuk melihat daftar surat keluar, atau buka semua surat sekaligus.
                            </p>
                        </div>
                        <Link
                            href={route('persuratan.folder', 'ALL')}
                            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:self-auto"
                        >
                            <span>Lihat Semua Surat</span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-sans text-xs font-bold tabular-nums text-slate-700">
                                {letters.length}
                            </span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                        {folderCards.map((folder) => (
                            <Link
                                key={folder.kode}
                                href={route('persuratan.folder', folder.kode)}
                                className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <CategoryBadgeWithTooltip
                                            code={folder.kode}
                                            className="h-8 w-8 rounded-lg text-sm font-extrabold"
                                        />
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                                            {folder.lastNumber}
                                        </span>
                                    </div>

                                    <h3 className="mt-4 text-sm font-bold text-slate-900 group-hover:text-blue-700">
                                        {folder.kode} &middot; {folder.nama}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                        {folder.deskripsi}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                    <span className="font-sans text-lg font-bold tabular-nums text-slate-900">
                                        {folder.count}{' '}
                                        <span className="text-xs font-medium text-slate-500">
                                            surat
                                        </span>
                                    </span>
                                    <span className="text-xs font-semibold text-blue-600 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5">
                                        Buka &rarr;
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'surat_keluar' && (selectedKode || isDedicatedFolderPage) && (
                <div className="space-y-4">
                    {!isDedicatedFolderPage && (
                        <div className="flex flex-wrap items-center justify-between gap-3 app-card px-4 py-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => selectFolder(null)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                >
                                    <span>&larr;</span>
                                    <span>Semua Kategori</span>
                                </button>

                                {selectedKode === 'ALL' ? (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800">
                                        Semua Surat ({filteredLetters.length})
                                    </span>
                                ) : (
                                    (() => {
                                        const activeFolder = folderCards.find(
                                            (f) => f.kode === selectedKode,
                                        );
                                        return (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                                                        CATEGORY_BADGE_STYLES[selectedKode] ??
                                                        'bg-slate-100 text-slate-700 border-slate-200'
                                                    }`}
                                                >
                                                    <span>{selectedKode}</span>
                                                    <span>&middot;</span>
                                                    <span>{activeFolder?.nama ?? selectedKode}</span>
                                                </span>
                                                {activeFolder && (
                                                    <span className="font-mono text-xs font-semibold text-slate-500">
                                                        Terakhir: {activeFolder.lastNumber}
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })()
                                )}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                    {/* Left Column: Daftar Surat */}
                    <div className="min-w-0 app-card p-4 sm:p-5 xl:col-span-5">
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative flex-1">
                                <Icon
                                    name="search"
                                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari perihal, nomor surat..."
                                    className="app-input-compact pl-9"
                                />
                            </div>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full app-input-compact font-medium sm:w-auto"
                            >
                                <option value="Semua Status">Semua Status</option>
                                {LETTER_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-400">
                            <span>Menampilkan {filteredLetters.length} dari {letters.length} surat</span>
                            {numberSequences.length > 0 && (
                                <span>Terakhir: {numberSequences[0]?.kode_jenis} / {numberSequences[0]?.urutan_terakhir}</span>
                            )}
                        </div>

                        <div className="mt-3 max-h-[420px] space-y-2.5 overflow-y-auto pr-1 sm:max-h-[740px]">
                            {filteredLetters.length === 0 ? (
                                <EmptyState
                                    title={letters.length === 0 ? 'Belum ada surat keluar' : 'Tidak ada surat cocok'}
                                    description={
                                        letters.length === 0
                                            ? 'Ajukan permintaan surat baru untuk memulai alur penomoran otomatis.'
                                            : 'Ubah kata kunci pencarian atau filter status.'
                                    }
                                />
                            ) : (
                                filteredLetters.map((letter) => (
                                    <button
                                        key={letter.id}
                                        type="button"
                                        onClick={() => handleSelectLetter(letter.id)}
                                        className={`w-full rounded-xl border p-3.5 text-left motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 hover:shadow-md hover:border-slate-300 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] cursor-pointer ${
                                            selectedLetter?.id === letter.id
                                                ? 'border-blue-400 bg-blue-50/40 ring-1 ring-blue-500/20'
                                                : 'border-slate-200/80 bg-white hover:bg-slate-50/60'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <CategoryBadgeWithTooltip
                                                code={letter.kode}
                                                className="h-5 min-w-5 rounded-md px-1.5 text-xs font-extrabold"
                                            />
                                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                                {letter.lingkup}
                                            </span>
                                            <Badge
                                                className={
                                                    STATUS_BADGE_STYLES[letter.status] ??
                                                    'bg-slate-100 text-slate-600 border-slate-200'
                                                }
                                            >
                                                {letter.status}
                                            </Badge>
                                            {letter.is_overdue && (
                                                <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                                                    <Icon name="alert" className="h-3 w-3" />
                                                    Lewat batas
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-2 line-clamp-2 text-xs font-bold text-slate-900">
                                            {letter.perihal}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-blue-600">
                                            {letter.nomor ?? 'Belum bernomor'}
                                        </p>
                                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                                            <span>{letter.unit_pengaju}</span>
                                            <span>
                                                {formatDate(letter.tanggal)} &bull; {letter.waiting_label}
                                            </span>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Right Column: Detail Surat */}
                    <div
                        ref={detailRef}
                        className="min-w-0 scroll-mt-20 app-card p-4 sm:p-6 xl:col-span-7"
                    >
                        {!selectedLetter ? (
                            <EmptyState
                                title="Pilih surat untuk melihat detail"
                                description="Detail alur kerja, berkas versi, dan tindakan Sekretaris Umum akan tampil di sini."
                                icon="clock"
                            />
                        ) : (
                            <div className="space-y-6">
                                {/* Detail Header */}
                                <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <CategoryBadgeWithTooltip
                                                code={selectedLetter.kode}
                                                className="h-6 w-6 rounded-lg text-xs font-extrabold"
                                            />
                                            <span className="font-mono text-xs font-bold text-blue-600">
                                                {selectedLetter.nomor ?? 'Belum bernomor'}
                                            </span>
                                            {selectedLetter.nomor && (
                                                <CopyButton text={selectedLetter.nomor} label="Salin nomor surat" />
                                            )}
                                            <Badge
                                                className={
                                                    STATUS_BADGE_STYLES[selectedLetter.status] ??
                                                    'bg-slate-100 text-slate-600 border-slate-200'
                                                }
                                            >
                                                {selectedLetter.status}
                                            </Badge>
                                            {selectedLetter.is_overdue && (
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                                                    <Icon name="alert" className="h-3.5 w-3.5" />
                                                    Lewat batas
                                                </span>
                                            )}
                                        </div>
                                        <h2 className="mt-2.5 text-base font-extrabold leading-snug text-slate-900">
                                            {selectedLetter.perihal}
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-600">
                                            {selectedLetter.kategori_nama ?? '—'} &bull; {selectedLetter.lingkup}{' '}
                                            &bull; {selectedLetter.periode ?? '—'}
                                        </p>
                                    </div>

                                    <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                                        {selectedLetter.event_date && (
                                            <CalendarActionMenu
                                                title={selectedLetter.perihal}
                                                eventDate={selectedLetter.event_date}
                                                eventTime={selectedLetter.event_time}
                                                location={selectedLetter.event_location}
                                                description={`Nomor Surat: ${selectedLetter.nomor || 'Belum bernomor'}\nTujuan: ${selectedLetter.penerima || '-'}`}
                                                icsUrl={selectedLetter.calendar_ics_url}
                                            />
                                        )}
                                        <a
                                            href={selectedLetter.download_numbered_url}
                                            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:flex-none ${
                                                selectedLetter.files?.length > 0
                                                    ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                                                    : 'pointer-events-none border-slate-200 bg-slate-50 text-slate-400'
                                            }`}
                                        >
                                            <Icon name="download" className="h-3.5 w-3.5" />
                                            Unduh PDF Bernomor
                                        </a>
                                        {canManage && selectedLetter.delete_url && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeleteTarget({
                                                        delete_url: selectedLetter.delete_url,
                                                        label: selectedLetter.perihal,
                                                        sublabel: selectedLetter.nomor || 'Surat Keluar',
                                                    })
                                                }
                                                className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Info Grid */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {[
                                        ['Unit Pengaju', selectedLetter.unit_pengaju],
                                        ['Penerima', selectedLetter.penerima],
                                        ['Pemegang Saat Ini', selectedLetter.pemegang_saat_ini],
                                        ['Tanggal Surat', formatDate(selectedLetter.tanggal)],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5"
                                        >
                                            <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-slate-600">
                                                {label}
                                            </p>
                                            <p className="mt-1 text-xs font-semibold text-slate-800">{value || '—'}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Stepper + Actions */}
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                                    <div className="rounded-xl border border-slate-200/80 p-4 lg:col-span-6">
                                        <WorkflowStepper
                                            currentStep={selectedLetter.current_step}
                                            status={selectedLetter.status}
                                        />
                                    </div>

                                    <div className="rounded-xl border border-slate-200/80 p-4 lg:col-span-6">
                                        <h3 className="text-xs font-bold text-slate-900">
                                            Tindakan Sekretaris Umum
                                        </h3>
                                        <p className="mt-0.5 text-xs text-slate-400">
                                            Penomoran otomatis terkunci per transaksi &amp; tercatat di Log Audit.
                                        </p>

                                        {canManage ? (
                                            <div className="mt-4 space-y-2.5">
                                                <button
                                                    type="button"
                                                    disabled={!selectedLetter.can_issue_number}
                                                    onClick={() =>
                                                        runAction(
                                                            route(
                                                                'persuratan.letters.issue-number',
                                                                selectedLetter.id,
                                                            ),
                                                        )
                                                    }
                                                    className="app-btn-primary w-full disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                                                >
                                                    Setujui &amp; Terbitkan Nomor
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={!selectedLetter.nomor || ['Dibatalkan', 'Diarsipkan'].includes(selectedLetter.status)}
                                                    onClick={() =>
                                                        runAction(
                                                            route(
                                                                'persuratan.letters.validate',
                                                                selectedLetter.id,
                                                            ),
                                                        )
                                                    }
                                                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
                                                >
                                                    Validasi / Sesuai (Arsipkan)
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={['Dibatalkan', 'Diarsipkan'].includes(selectedLetter.status)}
                                                    onClick={() => setShowFinalModal(true)}
                                                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
                                                >
                                                    <Icon name="upload" className="h-3.5 w-3.5" />
                                                    Unggah Berkas Final
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={['Dibatalkan', 'Diarsipkan'].includes(selectedLetter.status)}
                                                    onClick={() => setShowCancelModal(true)}
                                                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
                                                >
                                                    Minta Revisi / Batalkan Surat
                                                </button>
                                            </div>
                                        ) : isPanitia && selectedLetter.lingkup === 'Panitia' && selectedLetter.status === 'Bernomor' ? (
                                            <div className="mt-4 space-y-2.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowFinalModal(true)}
                                                    className="app-btn-primary w-full"
                                                >
                                                    <Icon name="upload" className="h-3.5 w-3.5" />
                                                    Unggah Berkas Final PDF
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-600">
                                                <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                                                <span>
                                                    Tindakan ini hanya tersedia untuk Sekretaris Umum atau Admin aktif
                                                    pada periode berjalan.
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Versi Berkas & Riwayat Status */}
                                <div>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="text-xs font-bold text-slate-900">
                                            Versi Berkas &amp; Riwayat Status
                                        </h3>
                                        <span className="text-xs text-slate-400">
                                            {historyTimeline.length} catatan
                                        </span>
                                    </div>

                                    <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                                        {historyTimeline.length === 0 ? (
                                            <div className="px-4 py-8 text-center text-xs text-slate-400">
                                                Belum ada versi berkas atau riwayat status untuk surat ini.
                                            </div>
                                        ) : (
                                            historyTimeline.map((entry) =>
                                                entry.file ? (
                                                    <div
                                                        key={entry.key}
                                                        className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                                                <Icon name="doc" className="h-4 w-4" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="break-words text-xs font-semibold text-slate-800 sm:truncate">
                                                                    Versi {entry.file.versi} &bull;{' '}
                                                                    {entry.file.jenis} &bull;{' '}
                                                                    {entry.file.nama_asli}
                                                                </p>
                                                                <p className="mt-0.5 text-xs text-slate-400">
                                                                    {formatSize(entry.file.ukuran)} &bull;{' '}
                                                                    {formatDateTime(entry.file.created_at)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                                                            {entry.file.preview_url && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setPreviewItem({
                                                                            berkas: entry.file.nama_asli,
                                                                            berkas_ukuran: entry.file.ukuran,
                                                                            periode: selectedLetter.periode,
                                                                            klasifikasi: selectedLetter.klasifikasi,
                                                                            tanggal: entry.file.created_at,
                                                                            has_file: true,
                                                                            preview_url: entry.file.preview_url,
                                                                            download_url: entry.file.download_url,
                                                                        })
                                                                    }
                                                                    title="Pratinjau berkas"
                                                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600"
                                                                >
                                                                    <Icon name="eye" className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                            <a
                                                                href={entry.file.download_url}
                                                                title="Unduh berkas"
                                                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600"
                                                            >
                                                                <Icon name="download" className="h-4 w-4" />
                                                            </a>
                                                            {canManage && entry.file.delete_url && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setDeleteTarget({
                                                                            delete_url: entry.file.delete_url,
                                                                            label: entry.file.nama_asli,
                                                                            sublabel: `Versi ${entry.file.versi} • ${entry.file.jenis}`,
                                                                        })
                                                                    }
                                                                    title="Hapus berkas"
                                                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                                >
                                                                    <Icon name="close" className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div
                                                        key={entry.key}
                                                        className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-semibold text-slate-700">
                                                                {entry.history.dari
                                                                    ? `${entry.history.dari} → ${entry.history.ke}`
                                                                    : entry.history.ke}
                                                            </p>
                                                            {entry.history.catatan && (
                                                                <p className="mt-0.5 truncate text-xs text-slate-600">
                                                                    {entry.history.catatan}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="shrink-0 text-left text-xs text-slate-400 sm:text-right">
                                                            <p className="font-medium text-slate-600">
                                                                {entry.history.user_name}
                                                            </p>
                                                            <p>{formatDateTime(entry.history.waktu)}</p>
                                                        </div>
                                                    </div>
                                                ),
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                </div>
            )}

            {/* Permintaan Surat */}
            {activeTab === 'permintaan' && (
                <div className="space-y-5">
                    {/* 2-Column Layout */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        {/* Left: Form Ajukan Permintaan Surat Baru */}
                        <div className="min-w-0 app-card p-4 sm:p-6 lg:col-span-7">
                            <h2 className="text-sm font-bold text-slate-900">Ajukan Permintaan Surat Baru</h2>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Untuk Bidang/Pengurus yang meminta dibuatkan surat oleh Sekretaris Umum. (Sekretaris Panitia dapat langsung membuat surat &amp; nomor otomatis kepanitiaan melalui tab Buat Surat Otomatis.)
                            </p>

                            <form onSubmit={submitInlineRequest} className="mt-5 space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <span className="mb-2 block text-xs font-semibold text-slate-700">
                                            Jalur Surat
                                        </span>
                                        <div className="flex items-center gap-5 pt-1">
                                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                                                <input
                                                    type="radio"
                                                    name="jalur_inline"
                                                    value="himpunan"
                                                    checked={inlineRequestForm.data.jalur === 'himpunan'}
                                                    onChange={(e) =>
                                                        inlineRequestForm.setData('jalur', e.target.value)
                                                    }
                                                    className="border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span>Himpunan</span>
                                            </label>
                                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                                                <input
                                                    type="radio"
                                                    name="jalur_inline"
                                                    value="kepanitiaan"
                                                    checked={inlineRequestForm.data.jalur === 'kepanitiaan'}
                                                    onChange={(e) =>
                                                        inlineRequestForm.setData('jalur', e.target.value)
                                                    }
                                                    className="border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span>Panitia</span>
                                            </label>
                                        </div>
                                    </div>

                                    <Field
                                        label="Kode Surat (A–E)"
                                        error={inlineRequestForm.errors.category_id}
                                    >
                                        <select
                                            value={inlineRequestForm.data.category_id}
                                            onChange={(e) =>
                                                inlineRequestForm.setData('category_id', e.target.value)
                                            }
                                            className={INPUT_CLASS}
                                        >
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.kode} — {cat.nama}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <Field
                                        label="Nama Kegiatan"
                                        error={inlineRequestForm.errors.nama_kegiatan}
                                    >
                                        <input
                                            type="text"
                                            value={inlineRequestForm.data.nama_kegiatan}
                                            onChange={(e) =>
                                                inlineRequestForm.setData('nama_kegiatan', e.target.value)
                                            }
                                            placeholder="Contoh: PELANTIKAN PENGURUS 2026"
                                            className={INPUT_CLASS}
                                        />
                                    </Field>

                                    <Field
                                        label="Tenggat Kebutuhan (Tidak boleh masa lalu)"
                                        error={inlineRequestForm.errors.tenggat}
                                    >
                                        <input
                                            type="date"
                                            min={todayString}
                                            value={inlineRequestForm.data.tenggat}
                                            onChange={(e) =>
                                                inlineRequestForm.setData('tenggat', e.target.value)
                                            }
                                            className={INPUT_CLASS}
                                        />
                                    </Field>
                                </div>

                                <Field
                                    label="Penerima / Tujuan Surat"
                                    error={inlineRequestForm.errors.tujuan}
                                >
                                    <input
                                        type="text"
                                        required
                                        value={inlineRequestForm.data.tujuan}
                                        onChange={(e) => inlineRequestForm.setData('tujuan', e.target.value)}
                                        placeholder="Contoh: Dekan FKIP Universitas Sulawesi Barat"
                                        className={INPUT_CLASS}
                                    />
                                </Field>

                                <Field label="Perihal Surat" error={inlineRequestForm.errors.perihal}>
                                    <input
                                        type="text"
                                        required
                                        value={inlineRequestForm.data.perihal}
                                        onChange={(e) => inlineRequestForm.setData('perihal', e.target.value)}
                                        placeholder="Contoh: Permohonan Peminjaman Aula & Peralatan Pelantikan"
                                        className={INPUT_CLASS}
                                    />
                                </Field>

                                {/* Drag-and-drop area */}
                                <div>
                                    <label
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDraggingDraft(true);
                                        }}
                                        onDragLeave={() => setIsDraggingDraft(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDraggingDraft(false);
                                            const file = e.dataTransfer.files?.[0];
                                            if (file) inlineRequestForm.setData('draft_file', file);
                                        }}
                                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition ${
                                            isDraggingDraft
                                                ? 'border-blue-400 bg-blue-50/60'
                                                : 'border-slate-300 bg-slate-50/60 hover:border-blue-300 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span className="text-xs font-bold text-slate-800">
                                            {inlineRequestForm.data.draft_file
                                                ? inlineRequestForm.data.draft_file.name
                                                : 'Unggah Draf Word (.DOCX)'}
                                        </span>
                                        <span className="mt-1 text-xs text-slate-600">
                                            Pilih berkas .DOCX atau seret ke sini (maks. 10 MB, tanpa editor di dalam app)
                                        </span>
                                        <input
                                            type="file"
                                            accept=".docx"
                                            className="hidden"
                                            onChange={(e) =>
                                                inlineRequestForm.setData(
                                                    'draft_file',
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                        />
                                    </label>
                                    {inlineRequestForm.errors.draft_file && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            {inlineRequestForm.errors.draft_file}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:items-center sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            inlineRequestForm.reset();
                                            inlineRequestForm.setData({
                                                jalur: 'himpunan',
                                                category_id: categories[0]?.id ?? '',
                                                nama_kegiatan: '',
                                                tenggat: '',
                                                tujuan: '',
                                                perihal: '',
                                                draft_file: null,
                                            });
                                        }}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 sm:w-auto"
                                    >
                                        Reset Form
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={inlineRequestForm.processing}
                                        className="app-btn-primary w-full sm:w-auto"
                                    >
                                        {inlineRequestForm.processing
                                            ? 'Mengirim...'
                                            : 'Kirim Permintaan →'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right: Antrean Permintaan Masuk */}
                        <div className="min-w-0 app-card p-4 sm:p-6 lg:col-span-5">
                            <h2 className="text-sm font-bold text-slate-900">
                                Antrean Permintaan Masuk ({letterRequests.length})
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Menunggu tindak lanjut Sekretaris Umum
                            </p>

                            <div className="mt-4 space-y-3">
                                {letterRequests.length === 0 ? (
                                    <EmptyState
                                        title="Antrean permintaan kosong"
                                        description="Belum ada permohonan surat yang diajukan pada periode ini."
                                    />
                                ) : (
                                    letterRequests.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-slate-300"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-xs font-bold text-slate-900">
                                                    {item.perihal}
                                                </p>
                                                <Badge
                                                    className={
                                                        REQUEST_STATUS_STYLES[item.status] ??
                                                        'bg-slate-100 text-slate-600 border-slate-200'
                                                    }
                                                >
                                                    {item.status}
                                                </Badge>
                                            </div>
                                            <p className="mt-1 text-xs text-slate-600">
                                                {item.kode ?? '—'} &bull; {item.kategori_nama ?? '—'} &bull;{' '}
                                                {item.unit ?? '—'}
                                                {item.tenggat ? ` • Tenggat: ${formatDate(item.tenggat)}` : ''}
                                            </p>
                                            {item.catatan_pengembalian && (
                                                <p className="mt-1.5 text-xs text-rose-600">
                                                    Catatan: {item.catatan_pengembalian}
                                                </p>
                                            )}

                                            {canManage && (
                                                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-2.5 text-xs">
                                                    {!item.has_letter &&
                                                        ['diterima', 'diproses'].includes(item.status) && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    runAction(
                                                                        route(
                                                                            'persuratan.requests.to-letter',
                                                                            item.id,
                                                                        ),
                                                                    )
                                                                }
                                                                className="font-semibold text-blue-600 hover:text-blue-700"
                                                            >
                                                                Buat Draf
                                                            </button>
                                                        )}
                                                    {item.status !== 'diterima' && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                patchRequestStatus(item.id, 'diterima')
                                                            }
                                                            className="font-semibold text-emerald-600 hover:text-emerald-700"
                                                        >
                                                            Terima
                                                        </button>
                                                    )}
                                                    {item.status !== 'dikembalikan' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => returnRequest(item)}
                                                            className="font-semibold text-rose-600 hover:text-rose-700"
                                                        >
                                                            Kembalikan
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Surat Masuk */}
            {activeTab === 'surat_masuk' && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    {/* Left: Daftar Surat Masuk */}
                    <div className="min-w-0 app-card p-4 sm:p-6 lg:col-span-7">
                        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-sm font-bold text-slate-900">Daftar Surat Masuk</h2>
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                                Tanpa Disposisi Sistem
                            </span>
                        </div>

                        <div className="mt-4 space-y-3">
                            {incomingLetters.length === 0 ? (
                                <EmptyState
                                    title="Belum ada surat masuk tercatat"
                                    description="Catat surat masuk melalui formulir di samping untuk menyimpannya ke arsip digital."
                                />
                            ) : (
                                incomingLetters.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="text-xs font-bold text-slate-900">{item.perihal}</p>
                                            <p className="mt-1 text-xs text-slate-600">
                                                {item.nomor_asal} &bull; {item.pengirim} &bull;{' '}
                                                {formatDate(item.tanggal_terima)}
                                            </p>
                                        </div>
                                        {item.has_file && (
                                            <div className="flex shrink-0 items-center gap-3 text-xs">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setPreviewItem({
                                                            berkas: item.berkas || item.perihal,
                                                            perihal: item.perihal,
                                                            periode: item.periode,
                                                            klasifikasi: 'umum',
                                                            tanggal: item.tanggal_terima,
                                                            has_file: item.has_file,
                                                            preview_url: item.preview_url,
                                                            download_url: item.download_url,
                                                        })
                                                    }
                                                    className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
                                                >
                                                    <Icon name="eye" className="h-3.5 w-3.5" />
                                                    Pratinjau
                                                </button>
                                                <a
                                                    href={item.download_url}
                                                    className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
                                                >
                                                    <Icon name="download" className="h-3.5 w-3.5" />
                                                    Unduh
                                                </a>
                                                {item.event_date && (
                                                    <CalendarActionMenu
                                                        compact
                                                        title={item.perihal}
                                                        eventDate={item.event_date}
                                                        eventTime={item.event_time}
                                                        location={item.event_location}
                                                        description={`Nomor Asal: ${item.nomor_asal}\nPengirim: ${item.pengirim}`}
                                                        icsUrl={item.calendar_ics_url}
                                                    />
                                                )}
                                                {canManage && item.delete_url && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                delete_url: item.delete_url,
                                                                label: item.perihal,
                                                                sublabel: `${item.nomor_asal} • ${item.pengirim}`,
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:text-rose-700"
                                                    >
                                                        Hapus
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Right: Catat Surat Masuk Baru (Sekum / Admin only) */}
                    {canManage && (
                    <div className="min-w-0 app-card p-4 sm:p-6 lg:col-span-5">
                        <h2 className="text-sm font-bold text-slate-900">Catat Surat Masuk Baru</h2>
                        <p className="mt-0.5 text-xs text-slate-600">
                            Pencatatan arsip surat masuk oleh Sekretaris Umum (tanpa disposisi).
                        </p>

                        <form onSubmit={submitIncomingLetter} className="mt-5 space-y-4">
                            <Field
                                label="Nomor Surat Asal"
                                error={incomingForm.errors.nomor_asal}
                            >
                                <input
                                    type="text"
                                    required
                                    value={incomingForm.data.nomor_asal}
                                    onChange={(e) =>
                                        incomingForm.setData('nomor_asal', e.target.value)
                                    }
                                    placeholder="Contoh: 091/UN55.4/KM/2026"
                                    className={INPUT_CLASS}
                                />
                            </Field>

                            <Field
                                label="Pengirim / Instansi"
                                error={incomingForm.errors.pengirim}
                            >
                                <input
                                    type="text"
                                    required
                                    value={incomingForm.data.pengirim}
                                    onChange={(e) =>
                                        incomingForm.setData('pengirim', e.target.value)
                                    }
                                    placeholder="Nama instansi / pengirim surat"
                                    className={INPUT_CLASS}
                                />
                            </Field>

                            <Field
                                label="Tanggal Terima"
                                error={incomingForm.errors.tanggal_terima}
                            >
                                <input
                                    type="date"
                                    required
                                    value={incomingForm.data.tanggal_terima}
                                    onChange={(e) =>
                                        incomingForm.setData('tanggal_terima', e.target.value)
                                    }
                                    className={INPUT_CLASS}
                                />
                            </Field>

                            <Field label="Perihal Surat" error={incomingForm.errors.perihal}>
                                <input
                                    type="text"
                                    required
                                    value={incomingForm.data.perihal}
                                    onChange={(e) => incomingForm.setData('perihal', e.target.value)}
                                    placeholder="Ringkasan perihal surat masuk"
                                    className={INPUT_CLASS}
                                />
                            </Field>

                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-2.5">
                                <p className="text-xs font-bold text-slate-800">
                                    Jadwal Kegiatan (Opsional)
                                </p>
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <Field label="Tanggal Kegiatan">
                                        <input
                                            type="date"
                                            value={incomingForm.data.event_date}
                                            onChange={(e) =>
                                                incomingForm.setData('event_date', e.target.value)
                                            }
                                            className="app-input-compact"
                                        />
                                    </Field>
                                    <Field label="Waktu (WITA)">
                                        <input
                                            type="time"
                                            value={incomingForm.data.event_time}
                                            onChange={(e) =>
                                                incomingForm.setData('event_time', e.target.value)
                                            }
                                            className="app-input-compact"
                                        />
                                    </Field>
                                </div>
                                <Field label="Lokasi Kegiatan">
                                    <input
                                        type="text"
                                        value={incomingForm.data.event_location}
                                        onChange={(e) =>
                                            incomingForm.setData('event_location', e.target.value)
                                        }
                                        placeholder="Contoh: Ruang Seminar FKIP / Sekretariat HIMATEKVA"
                                        className="app-input-compact"
                                    />
                                </Field>
                            </div>

                            <div>
                                <label
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDraggingIncoming(true);
                                    }}
                                    onDragLeave={() => setIsDraggingIncoming(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDraggingIncoming(false);
                                        const file = e.dataTransfer.files?.[0];
                                        if (file) incomingForm.setData('file', file);
                                    }}
                                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition ${
                                        isDraggingIncoming
                                            ? 'border-blue-400 bg-blue-50/60'
                                            : 'border-slate-300 bg-slate-50/60 hover:border-blue-300 hover:bg-slate-50'
                                    }`}
                                >
                                    <span className="text-xs font-bold text-slate-800">
                                        {incomingForm.data.file
                                            ? incomingForm.data.file.name
                                            : 'Unggah Pindaian / PDF Surat Masuk'}
                                    </span>
                                    <span className="mt-1 text-xs text-slate-600">
                                        Format PDF / JPG / PNG (maks. 10 MB)
                                    </span>
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        className="hidden"
                                        onChange={(e) =>
                                            incomingForm.setData('file', e.target.files?.[0] ?? null)
                                        }
                                    />
                                </label>
                                {incomingForm.errors.file && (
                                    <p className="mt-1 text-xs font-medium text-rose-600">
                                        {incomingForm.errors.file}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={incomingForm.processing}
                                className="app-btn-primary w-full"
                            >
                                {incomingForm.processing ? 'Menyimpan...' : 'Simpan Surat Masuk'}
                            </button>
                        </form>
                    </div>
                    )}
                </div>
            )}

            {/* Templat DOCX */}
            {activeTab === 'templat' && (
                <div className="space-y-4">
                    <div className="flex flex-col gap-3 app-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">Templat Surat Resmi DOCX</h2>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Format kop surat dan susunan baku resmi HIMATEKVA FKIP Unsulbar periode{' '}
                                {activePeriodName}.
                            </p>
                        </div>

                        {canManage && (
                            <button
                                type="button"
                                onClick={() => setShowTemplateModal(true)}
                                className="app-btn-primary w-full sm:w-auto"
                            >
                                + Unggah Versi Baru
                            </button>
                        )}
                    </div>

                    <div className="app-card p-4 sm:p-6">
                        <div className="space-y-3">
                            {[
                                {
                                    kode: 'A',
                                    label: 'A · Internal — Templat Surat (Undangan, Pemberitahuan, Rapat)',
                                },
                                {
                                    kode: 'B',
                                    label: 'B · Eksternal — Templat Surat (Permohonan, Peminjaman, Kerja Sama)',
                                },
                                {
                                    kode: 'C',
                                    label: 'C · Tugas/Mandat — Templat Surat Tugas & Mandat Delegasi',
                                },
                                {
                                    kode: 'D',
                                    label: 'D · Sertifikat — Templat Sertifikat Kegiatan (1 Nomor Kolektif)',
                                },
                                {
                                    kode: 'E',
                                    label: 'E · Keputusan (SK) — Templat Surat Keputusan (SK Kepengurusan / Panitia)',
                                },
                            ].map((item) => {
                                const activeTemplate = templates.find(
                                    (t) => t.kode === item.kode && t.aktif,
                                );
                                return (
                                    <div
                                        key={item.kode}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3.5"
                                    >
                                        <div className="min-w-0 flex-1 break-words text-xs font-bold text-slate-800">
                                            {activeTemplate
                                                ? `${item.kode} · ${activeTemplate.kategori_nama ?? ''} — ${activeTemplate.nama} • v${activeTemplate.versi}.0 Aktif`
                                                : `${item.label} • Belum ada berkas`}
                                        </div>

                                        {activeTemplate && activeTemplate.has_file ? (
                                            <a
                                                href={activeTemplate.download_url}
                                                className="inline-flex w-full shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 sm:w-auto"
                                            >
                                                Unduh DOCX
                                            </a>
                                        ) : (
                                            <span className="inline-flex w-full shrink-0 cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-400 sm:w-auto">
                                                Unduh DOCX
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Ringkasan Nomor Terakhir & Log Audit (hanya untuk Surat Keluar & Permintaan) */}
            {(activeTab === 'surat_keluar' || activeTab === 'permintaan') && (
            <div className="grid grid-cols-1 gap-5 border-t border-slate-200/80 pt-5 lg:grid-cols-12">
                <div className="min-w-0 app-card p-4 font-sans sm:p-5 lg:col-span-6">
                    <h2 className="text-xs font-bold text-slate-900">
                        Nomor Urut Terakhir per Kategori ({activeYear})
                    </h2>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {numberSequences.map((seq) => (
                            <div
                                key={seq.kode_jenis}
                                className="flex min-w-0 flex-col items-start rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5"
                            >
                                <CategoryBadgeWithTooltip
                                    code={seq.kode_jenis}
                                    className="h-6 min-w-[24px] rounded-md px-1.5 text-[11px] font-extrabold"
                                />
                                <span className="mt-2 truncate w-full text-xs font-medium text-slate-600">
                                    {seq.short_name ?? seq.kode_jenis}
                                </span>
                                <span className="mt-0.5 font-mono text-sm font-bold tabular-nums text-slate-900">
                                    {String(seq.urutan_terakhir ?? 0).padStart(3, '0')}
                                </span>
                            </div>
                        ))}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                        Nomor surat diberikan otomatis berurutan. Nomor yang dibatalkan tidak digunakan kembali.
                    </p>
                </div>

                <div className="min-w-0 app-card p-4 sm:p-5 lg:col-span-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-xs font-bold text-slate-900">Log Audit Terbaru</h2>
                        <Badge className="border-slate-200 bg-slate-50 text-slate-600">Hanya baca</Badge>
                    </div>
                    <div className="mt-3 max-h-36 space-y-2 overflow-y-auto">
                        {auditLogs.length === 0 ? (
                            <p className="text-xs text-slate-400">Belum ada aktivitas tercatat.</p>
                        ) : (
                            auditLogs.slice(0, 6).map((log) => (
                                <div
                                    key={log.id}
                                    className="flex flex-col items-start gap-0.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                                >
                                    <p className="break-words text-slate-600 sm:truncate">
                                        <span className="font-semibold text-slate-800">{log.user_name}</span>{' '}
                                        {log.aksi} ({log.objek})
                                    </p>
                                    <span className="shrink-0 text-slate-400">{formatDateTime(log.waktu)}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
            )}

            {/* Modal: Buat Permintaan */}
            <Modal
                open={showRequestModal}
                onClose={() => setShowRequestModal(false)}
                title="Buat Permintaan Surat"
                subtitle="Permintaan baru akan tercatat pada tabel letter_requests."
            >
                <form onSubmit={submitRequest} className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field label="Unit Pengaju" error={requestForm.errors.unit_id}>
                            <select
                                value={requestForm.data.unit_id}
                                onChange={(e) => requestForm.setData('unit_id', e.target.value)}
                                className={INPUT_CLASS}
                            >
                                <option value="">Pilih unit</option>
                                {units.map((unit) => (
                                    <option key={unit.id} value={unit.id}>
                                        {unit.nama}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Kategori Surat (A–E)" error={requestForm.errors.category_id}>
                            <select
                                value={requestForm.data.category_id}
                                onChange={(e) => requestForm.setData('category_id', e.target.value)}
                                className={INPUT_CLASS}
                            >
                                <option value="">Pilih kategori</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.kode} — {category.nama}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    <Field label="Perihal" error={requestForm.errors.perihal}>
                        <input
                            type="text"
                            value={requestForm.data.perihal}
                            onChange={(e) => requestForm.setData('perihal', e.target.value)}
                            placeholder="Contoh: Surat undangan rapat koordinasi"
                            className={INPUT_CLASS}
                        />
                    </Field>

                    <Field label="Tujuan / Penerima" error={requestForm.errors.tujuan}>
                        <input
                            type="text"
                            value={requestForm.data.tujuan}
                            onChange={(e) => requestForm.setData('tujuan', e.target.value)}
                            placeholder="Nama penerima atau instansi"
                            className={INPUT_CLASS}
                        />
                    </Field>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field label="Waktu & Tempat" error={requestForm.errors.waktu_tempat}>
                            <input
                                type="text"
                                value={requestForm.data.waktu_tempat}
                                onChange={(e) => requestForm.setData('waktu_tempat', e.target.value)}
                                placeholder="Opsional"
                                className={INPUT_CLASS}
                            />
                        </Field>
                        <Field label="Tenggat" error={requestForm.errors.tenggat}>
                            <input
                                type="date"
                                value={requestForm.data.tenggat}
                                onChange={(e) => requestForm.setData('tenggat', e.target.value)}
                                className={INPUT_CLASS}
                            />
                        </Field>
                    </div>

                    <Field label="Isian / Keterangan" error={requestForm.errors.isian}>
                        <textarea
                            rows={3}
                            value={requestForm.data.isian}
                            onChange={(e) => requestForm.setData('isian', e.target.value)}
                            placeholder="Detail isi surat (opsional)"
                            className={INPUT_CLASS}
                        />
                    </Field>

                    <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => setShowRequestModal(false)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:w-auto"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={requestForm.processing}
                            className="app-btn-primary w-full sm:w-auto"
                        >
                            {requestForm.processing ? 'Mengirim...' : 'Ajukan Permintaan'}
                        </button>
                    </div>
                </form>
            </Modal>

            <UploadFinalModal
                open={showFinalModal && Boolean(selectedLetter)}
                onClose={() => setShowFinalModal(false)}
                letter={selectedLetter}
            />

            <LetterActionModal
                open={showCancelModal && Boolean(selectedLetter)}
                onClose={() => setShowCancelModal(false)}
                letter={selectedLetter}
                initialMode="cancel"
            />

            {/* Modal: Unggah Versi Baru Templat DOCX */}
            <Modal
                open={showTemplateModal}
                onClose={() => setShowTemplateModal(false)}
                title="Unggah Templat DOCX Versi Baru"
                subtitle="Versi sebelumnya untuk kategori yang sama akan otomatis dinonaktifkan."
            >
                <form onSubmit={submitTemplate} className="space-y-3.5">
                    <Field label="Kategori Surat (A–E)" error={templateForm.errors.category_id}>
                        <select
                            value={templateForm.data.category_id}
                            onChange={(e) => templateForm.setData('category_id', e.target.value)}
                            className={INPUT_CLASS}
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.kode} — {cat.nama}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Nama / Deskripsi Templat" error={templateForm.errors.nama}>
                        <input
                            type="text"
                            value={templateForm.data.nama}
                            onChange={(e) => templateForm.setData('nama', e.target.value)}
                            placeholder="Contoh: Templat Surat (Undangan, Pemberitahuan, Rapat)"
                            className={INPUT_CLASS}
                        />
                    </Field>
                    <Field label="Berkas Templat (.DOCX, maks. 10 MB)" error={templateForm.errors.file}>
                        <input
                            type="file"
                            accept=".docx"
                            required
                            onChange={(e) => templateForm.setData('file', e.target.files?.[0] ?? null)}
                            className={INPUT_CLASS}
                        />
                    </Field>
                    <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => setShowTemplateModal(false)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:w-auto"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={templateForm.processing}
                            className="app-btn-primary w-full sm:w-auto"
                        >
                            {templateForm.processing ? 'Mengunggah...' : 'Unggah Templat'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal: Kembalikan Permintaan */}
            <Modal
                open={Boolean(returningRequest)}
                onClose={() => setReturningRequest(null)}
                title="Kembalikan Permintaan Surat"
                subtitle={returningRequest ? returningRequest.perihal : ''}
                width="max-w-md"
            >
                <form onSubmit={submitReturnRequest} className="space-y-3.5">
                    <Field
                        label="Catatan Pengembalian untuk Pemohon"
                        error={returnForm.errors.catatan_pengembalian}
                    >
                        <textarea
                            rows={3}
                            required
                            value={returnForm.data.catatan_pengembalian}
                            onChange={(e) =>
                                returnForm.setData('catatan_pengembalian', e.target.value)
                            }
                            placeholder="Jelaskan bagian yang perlu diperbaiki oleh pemohon"
                            className={INPUT_CLASS}
                        />
                    </Field>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => setReturningRequest(null)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:w-auto"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={returnForm.processing}
                            className="w-full rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 sm:w-auto"
                        >
                            {returnForm.processing ? 'Mengirim...' : 'Kembalikan'}
                        </button>
                    </div>
                </form>
            </Modal>

            {previewItem && (
                <Suspense fallback={null}>
                    <DocumentPreviewModal
                        open={Boolean(previewItem)}
                        onClose={() => setPreviewItem(null)}
                        item={previewItem}
                    />
                </Suspense>
            )}

            <DeleteConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                target={deleteTarget}
            />

            <AutoInvitationModal
                open={showAutoInvitationModal}
                onClose={() => setShowAutoInvitationModal(false)}
                defaultKode={activeFolderKode || selectedKode || 'A'}
            />
        </AuthenticatedLayout>
    );
}
