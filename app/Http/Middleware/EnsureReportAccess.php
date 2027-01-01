<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureReportAccess
{
    /**
     * Allow access only to active Admin, Sekretaris Umum, or Ketua Himpunan.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->canViewReports()) {
            abort(403, 'Akses ditolak. Laporan Agenda hanya tersedia untuk Sekretaris Umum, Admin, atau Ketua Himpunan.');
        }

        return $next($request);
    }
}
