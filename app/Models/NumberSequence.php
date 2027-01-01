<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NumberSequence extends Model
{
    protected $fillable = [
        'tahun',
        'kode_jenis',
        'urutan_terakhir',
        'format',
    ];

    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
            'urutan_terakhir' => 'integer',
        ];
    }

    public function letters(): HasMany
    {
        return $this->hasMany(Letter::class, 'sequence_id');
    }
}
