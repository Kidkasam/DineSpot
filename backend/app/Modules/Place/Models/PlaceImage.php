<?php

namespace App\Modules\Place\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Venue photo hosted on Cloudinary (only the HTTPS delivery URL is stored).
 */
class PlaceImage extends Model
{
    protected $fillable = [
        'place_id',
        'image_url',
        'is_cover',
        'display_order',
    ];

    protected function casts(): array
    {
        return [
            'is_cover' => 'boolean',
            'display_order' => 'integer',
        ];
    }

    public function place(): BelongsTo
    {
        return $this->belongsTo(Place::class);
    }
}
