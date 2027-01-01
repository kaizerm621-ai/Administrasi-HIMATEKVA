<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class LetterRequest extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'requester_id',
        'unit_id',
        'category_id',
        'period_id',
        'perihal',
        'tujuan',
        'waktu_tempat',
        'tenggat',
        'isian',
        'lampiran_path',
        'catatan_pengembalian',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'tenggat' => 'date',
            'isian' => 'array',
        ];
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(Period::class);
    }

    public function letters(): HasMany
    {
        return $this->hasMany(Letter::class, 'request_id');
    }
}
