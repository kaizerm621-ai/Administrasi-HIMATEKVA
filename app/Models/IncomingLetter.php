<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class IncomingLetter extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'period_id',
        'recorder_id',
        'nomor_asal',
        'pengirim',
        'perihal',
        'tanggal_terima',
        'event_date',
        'event_time',
        'event_location',
        'path',
        'hash',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_terima' => 'date',
            'event_date' => 'date:Y-m-d',
        ];
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(Period::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorder_id');
    }
}
