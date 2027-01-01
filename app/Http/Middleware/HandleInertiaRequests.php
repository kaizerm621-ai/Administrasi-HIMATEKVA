<?php

namespace App\Http\Middleware;

use App\Models\Period;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $activePeriod = Period::where('status', 'aktif')->first();
        $assignment = $user ? $user->activeAssignment($activePeriod) : null;

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'status' => $user->status,
                ] : null,
                'assignment' => $assignment ? [
                    'id' => $assignment->id,
                    'peran' => $assignment->peran,
                    'admin' => (bool) $assignment->admin,
                    'unit_id' => $assignment->unit_id,
                    'unit' => $assignment->unit ? [
                        'id' => $assignment->unit->id,
                        'nama' => $assignment->unit->nama,
                        'jenis' => $assignment->unit->jenis,
                    ] : null,
                ] : null,
            ],
            'activePeriod' => $activePeriod ? [
                'id' => $activePeriod->id,
                'nama' => $activePeriod->nama,
                'mulai' => $activePeriod->mulai?->toDateString(),
                'selesai' => $activePeriod->selesai?->toDateString(),
                'status' => $activePeriod->status,
            ] : null,
        ];
    }
}
