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
     */
    public function activeAssignment(?Period $period = null): ?Assignment
    {
        $activePeriod = $period ?? Period::where('status', 'aktif')->first();

        if (! $activePeriod) {
            return null;
        }

        return $this->assignments()
            ->with('unit')
            ->where('period_id', $activePeriod->id)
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
            && ($assignment->admin || $assignment->peran === 'sekretaris_umum');
    }
}
