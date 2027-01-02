<?php

namespace App\Http\Middleware;

use App\Models\Letter;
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
        $activePeriod = $user ? Period::where('status', 'aktif')->first() : null;
        $assignment = $user ? $user->activeAssignment($activePeriod) : null;
        $pendingSuratCount = ($user && $activePeriod)
            ? Letter::where('period_id', $activePeriod->id)->where('status', 'Diajukan')->count()
            : 0;

        return [
            ...parent::share($request),
            'pendingSuratCount' => $pendingSuratCount,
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
                'role' => $assignment?->peran,
                'is_admin' => $user ? $user->isActiveAdmin($activePeriod) : false,
            ],
            'activePeriod' => $activePeriod ? [
                'id' => $activePeriod->id,
                'nama' => $activePeriod->nama,
                'mulai' => $activePeriod->mulai?->toDateString(),
                'selesai' => $activePeriod->selesai?->toDateString(),
                'status' => $activePeriod->status,
            ] : null,
            'flash' => [
                'success' => $this->normalizeFlash($request->session()->get('success'), 'success'),
                'error' => $this->normalizeFlash($request->session()->get('error'), 'error'),
                'generated_letter' => fn () => $request->session()->get('generated_letter'),
            ],
        ];
    }

    /**
     * Normalisasi pesan flash agar frontend selalu menerima bentuk
     * { type, variant, title, message } atau null.
     *
     * Flash lama berupa string tetap didukung.
     *
     * @return array{type: string, variant: string, title: string|null, message: string|null}|null
     */
    private function normalizeFlash(mixed $flash, string $type): ?array
    {
        if ($flash === null || $flash === '') {
            return null;
        }

        if (is_string($flash)) {
            return [
                'type' => $type,
                'variant' => $type === 'error' ? 'error' : 'success',
                'title' => null,
                'message' => $flash,
            ];
        }

        if (is_array($flash)) {
            $variant = is_string($flash['variant'] ?? null)
                ? $flash['variant']
                : ($type === 'error' ? 'error' : 'success');

            return [
                'type' => $type,
                'variant' => $variant,
                'title' => isset($flash['title']) && is_string($flash['title']) ? $flash['title'] : null,
                'message' => isset($flash['message']) && is_string($flash['message']) ? $flash['message'] : null,
            ];
        }

        return null;
    }
}
