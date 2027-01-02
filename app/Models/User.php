<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'status'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, SoftDeletes;

    /** @var array<string, ?Assignment> */
    protected array $memoizedAssignments = [];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(Assignment::class);
    }

    public function letterRequests(): HasMany
    {
        return $this->hasMany(LetterRequest::class, 'requester_id');
    }

    public function letters(): HasMany
    {
        return $this->hasMany(Letter::class, 'creator_id');
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(StatusHistory::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'uploader_id');
    }

    public function incomingLetters(): HasMany
    {
        return $this->hasMany(IncomingLetter::class, 'recorder_id');
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class);
    }

    /**
     * Get the user's assignment for the given or currently active period.
     * Falls back to the user's latest assignment if no period is currently active.
     */
    public function activeAssignment(?Period $period = null): ?Assignment
    {
        $cacheKey = $period ? 'p_'.$period->id : 'active';
        if (array_key_exists($cacheKey, $this->memoizedAssignments)) {
            return $this->memoizedAssignments[$cacheKey];
        }

        $activePeriod = $period ?? Period::where('status', 'aktif')->first();

        if ($activePeriod) {
            return $this->memoizedAssignments[$cacheKey] = $this->assignments()
                ->with('unit')
                ->where('period_id', $activePeriod->id)
                ->first();
        }

        return $this->memoizedAssignments[$cacheKey] = $this->assignments()
            ->with('unit')
            ->latest('id')
            ->first();
    }

    /**
     * Determine whether the user is an active Admin or Sekretaris Umum.
     */
    public function isActiveAdmin(?Period $period = null): bool
    {
        if ($this->status !== 'aktif') {
            return false;
        }

        $assignment = $this->activeAssignment($period);

        return $assignment !== null
            && ($assignment->admin || in_array($assignment->peran, ['sekretaris_umum', 'sekum', 'admin'], true));
    }

    /**
     * Alias helper for checking full Admin / Sekretaris Umum privileges.
     */
    public function isAdmin(?Period $period = null): bool
    {
        return $this->isActiveAdmin($period);
    }

    /**
     * Determine whether the user can access the automatic letter generator.
     */
    public function canGenerateLetters(?Period $period = null): bool
    {
        return $this->isActiveAdmin($period) || $this->activeRole($period) === 'sekretaris_panitia';
    }

    public function activeRole(?Period $period = null): ?string
    {
        if ($this->status !== 'aktif') {
            return null;
        }

        return $this->activeAssignment($period)?->peran;
    }

    public function canViewReports(?Period $period = null): bool
    {
        return $this->isActiveAdmin($period) || $this->activeRole($period) === 'ketua';
    }

    public function canViewIncomingLetters(?Period $period = null): bool
    {
        return $this->isActiveAdmin($period) || $this->activeRole($period) === 'ketua';
    }

    public function canViewLetter(Letter $letter, ?Period $period = null): bool
    {
        if ($this->status !== 'aktif') {
            return false;
        }

        if ($this->isActiveAdmin($period) || $this->activeRole($period) === 'ketua') {
            return true;
        }

        $assignment = $this->activeAssignment($period);
        $peran = $assignment?->peran;

        if ($peran === 'sekretaris_panitia') {
            return $letter->lingkup === 'kepanitiaan'
                && ($letter->creator_id === $this->id
                    || ($assignment->unit_id !== null && $letter->request?->unit_id === $assignment->unit_id));
        }

        if ($peran === 'bidang') {
            return $letter->creator_id === $this->id
                || ($assignment->unit_id !== null && $letter->request?->unit_id === $assignment->unit_id);
        }

        if ($peran === 'bendahara') {
            return $letter->creator_id === $this->id
                || $letter->klasifikasi === 'keuangan'
                || ($assignment->unit_id !== null && $letter->request?->unit_id === $assignment->unit_id);
        }

        return $letter->creator_id === $this->id;
    }

    public function canUploadFinalLetter(Letter $letter, ?Period $period = null): bool
    {
        if ($this->isActiveAdmin($period)) {
            return true;
        }

        $assignment = $this->activeAssignment($period);

        return $this->status === 'aktif'
            && $assignment?->peran === 'sekretaris_panitia'
            && $letter->lingkup === 'kepanitiaan'
            && $letter->status === 'Bernomor'
            && ($letter->creator_id === $this->id
                || ($assignment->unit_id !== null && $letter->request?->unit_id === $assignment->unit_id));
    }
}
