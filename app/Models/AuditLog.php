<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditLog extends Model
{
    protected $fillable = [
        'user_id',
        'aksi',
        'objek',
        'objek_id',
        'detail',
        'waktu',
    ];

    protected function casts(): array
    {
        return [
            'objek_id' => 'integer',
            'detail' => 'array',
            'waktu' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
