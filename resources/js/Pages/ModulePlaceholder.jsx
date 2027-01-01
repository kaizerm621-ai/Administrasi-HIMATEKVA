import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function ModulePlaceholder({ title, description }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-slate-900">
                        {title}
                    </h1>
                    <p className="mt-0.5 text-sm text-slate-500">
                        Modul Sistem Informasi Administrasi HIMATEKVA
                    </p>
                </div>
            }
        >
            <Head title={title} />

            <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
                <div className="max-w-2xl">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        Tahap Pengembangan Berikutnya
                    </span>
                    <h2 className="mt-4 text-lg font-semibold text-slate-900">
                        {title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {description}
                    </p>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
