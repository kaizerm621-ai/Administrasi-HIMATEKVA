<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Letter extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'request_id',
        'period_id',
        'category_id',
        'creator_id',
        'sequence_id',
        'urutan',
        'nomor',
        'nama_kegiatan',
        'perihal',
        'penerima',
        'lampiran',
        'tembusan',
        'tanggal',
        'event_date',
        'event_time',
        'event_location',
        'klasifikasi',
        'lingkup',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
            'tanggal' => 'date',
            'event_date' => 'date:Y-m-d',
        ];
    }

    public function request(): BelongsTo
    {
        return $this->belongsTo(LetterRequest::class, 'request_id');
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(Period::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creator_id');
    }

    public function sequence(): BelongsTo
    {
        return $this->belongsTo(NumberSequence::class, 'sequence_id');
    }

    public function files(): HasMany
    {
        return $this->hasMany(LetterFile::class);
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(StatusHistory::class);
    }
}
