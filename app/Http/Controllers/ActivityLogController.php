<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    private const ROLE_LABELS = [
        'ketua' => 'Ketua Himpunan',
        'sekretaris_umum' => 'Sekretaris Umum',
        'sekum' => 'Sekretaris Umum',
        'sekretaris_panitia' => 'Sekretaris Panitia',
        'bidang' => 'Bidang',
        'bendahara' => 'Bendahara',
        'pengurus' => 'Pengurus',
        'admin' => 'Admin',
    ];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $module = (string) $request->input('module', '');
        $action = (string) $request->input('action', '');
        $dateFrom = (string) $request->input('date_from', '');
        $dateTo = (string) $request->input('date_to', '');

        $now = now();

        $kpis = [
            'today_count' => ActivityLog::whereDate('created_at', $now->toDateString())->count(),
            'month_count' => ActivityLog::whereYear('created_at', $now->year)
                ->whereMonth('created_at', $now->month)
                ->count(),
            'template_changes_count' => ActivityLog::where('module', 'Template')->count(),
            'delete_count' => ActivityLog::where('action', 'delete')->count(),
        ];

        $query = ActivityLog::with(['user.assignments'])
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('description', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($uq) use ($search) {
                            $uq->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($module !== '', fn ($q) => $q->where('module', $module))
            ->when($action !== '', fn ($q) => $q->where('action', $action))
            ->when($dateFrom !== '', fn ($q) => $q->whereDate('created_at', '>=', $dateFrom))
            ->when($dateTo !== '', fn ($q) => $q->whereDate('created_at', '<=', $dateTo))
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        $logs = $query->paginate(15)->withQueryString()->through(function (ActivityLog $log) {
            $roleKey = $log->user?->activeRole();

            return [
                'id' => $log->id,
                'user_name' => $log->user?->name ?? 'Sistem',
                'user_role' => $roleKey ? (self::ROLE_LABELS[$roleKey] ?? ucfirst(str_replace('_', ' ', $roleKey))) : 'Sistem',
                'action' => $log->action,
                'module' => $log->module,
                'description' => $log->description,
                'ip_address' => $log->ip_address,
                'created_at' => $log->created_at?->translatedFormat('d M Y, H:i') ?? '-',
                'created_at_full' => $log->created_at?->translatedFormat('d F Y, H:i:s') ?? '-',
            ];
        });

        return Inertia::render('LogAktivitas/Index', [
            'kpis' => $kpis,
            'logs' => $logs,
            'filters' => [
                'search' => $search,
                'module' => $module,
                'action' => $action,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
        ]);
    }
}
