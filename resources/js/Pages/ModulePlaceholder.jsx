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
                    <p className="app-page-subtitle">
                        Modul Sistem Informasi Administrasi HIMATEKVA
                    </p>
                </div>
            }
        >
            <Head title={title} />

            <div className="app-card p-8">
                <div className="max-w-2xl">
                    <span className="app-badge border-blue-200/80 bg-blue-50 px-2.5 py-0.5 text-blue-700">
                        Tahap Pengembangan Berikutnya
                    </span>
                    <h2 className="mt-4 app-section-title">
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
