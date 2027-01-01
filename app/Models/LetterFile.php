<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LetterFile extends Model
{
    protected $fillable = [
        'letter_id',
        'jenis',
        'versi',
        'path',
        'hash',
        'ukuran',
        'nama_asli',
    ];

    protected function casts(): array
    {
        return [
            'versi' => 'integer',
            'ukuran' => 'integer',
        ];
    }

    public function letter(): BelongsTo
    {
        return $this->belongsTo(Letter::class);
    }
}
