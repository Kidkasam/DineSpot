<?php

namespace App\Modules\Place\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One weekday's opening window for a place.
 *
 * day_of_week: 0 = Sunday ... 6 = Saturday. Times are local Africa/Addis_Ababa
 * wall-clock times stored as TIME (HH:MM:SS).
 */
class OperatingHour extends Model
{
    public const SUNDAY = 0;

    public const SATURDAY = 6;

    protected $fillable = [
        'place_id',
        'day_of_week',
        'opens_at',
        'closes_at',
        'is_closed',
    ];

    protected function casts(): array
    {
        return [
            'day_of_week' => 'integer',
            'is_closed' => 'boolean',
        ];
    }

    public function place(): BelongsTo
    {
        return $this->belongsTo(Place::class);
    }

    /**
     * True when the row has both times and is not marked closed.
     */
    public function hasTimes(): bool
    {
        return ! $this->is_closed && $this->opens_at !== null && $this->closes_at !== null;
    }

    /**
     * Shift crosses midnight, e.g. 18:00-02:00 (closes on the next calendar day).
     */
    public function isOvernight(): bool
    {
        return $this->hasTimes() && $this->opensAtSeconds() > $this->closesAtSeconds();
    }

    /**
     * Equal open and close times mean the venue is open for the whole day.
     */
    public function isAllDay(): bool
    {
        return $this->hasTimes() && $this->opensAtSeconds() === $this->closesAtSeconds();
    }

    public function opensAtSeconds(): ?int
    {
        return self::toSeconds($this->opens_at);
    }

    public function closesAtSeconds(): ?int
    {
        return self::toSeconds($this->closes_at);
    }

    /**
     * Convert "HH:MM" or "HH:MM:SS" to seconds after midnight.
     */
    public static function toSeconds(?string $time): ?int
    {
        if ($time === null || $time === '') {
            return null;
        }

        $parts = array_map('intval', explode(':', $time));

        return ($parts[0] * 3600) + (($parts[1] ?? 0) * 60) + ($parts[2] ?? 0);
    }
}
