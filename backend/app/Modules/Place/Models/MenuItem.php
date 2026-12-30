<?php

namespace App\Modules\Place\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A dish or drink. Linked to its place only through menu_section_id (BCNF).
 */
class MenuItem extends Model
{
    protected $fillable = [
        'menu_section_id',
        'name',
        'price',
        'description',
        'image_url',
        'is_available',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_available' => 'boolean',
        ];
    }

    public function section(): BelongsTo
    {
        return $this->belongsTo(MenuSection::class, 'menu_section_id');
    }
}
