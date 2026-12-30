<?php

namespace App\Modules\Discovery\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Saved venue bookmark owned by a diner (unique per user_id + place_id).
 */
class PlaceBookmark extends Model
{
    protected $fillable = [
        'user_id',
        'place_id',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function place(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Place\Models\Place::class);
    }
}
