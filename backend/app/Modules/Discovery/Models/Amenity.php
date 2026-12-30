<?php

namespace App\Modules\Discovery\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * Normalized dining venue amenity (e.g. Wi-Fi, Parking, Outdoor Seating).
 */
class Amenity extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'icon',
    ];

    public function places(): BelongsToMany
    {
        return $this->belongsToMany(
            \App\Modules\Place\Models\Place::class,
            'amenity_place',
            'amenity_id',
            'place_id'
        );
    }
}
