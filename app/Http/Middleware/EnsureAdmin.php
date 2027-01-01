<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    /**
     * Handle an incoming request.
     *
     * Only active users with an admin flag or 'sekretaris_umum' role
     * in the currently active period may proceed.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isActiveAdmin()) {
            abort(403, 'Akses ditolak. Fitur ini hanya tersedia untuk Sekretaris Umum atau Admin aktif.');
        }

        return $next($request);
    }
}
