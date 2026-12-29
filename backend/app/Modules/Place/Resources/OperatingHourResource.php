<?php

namespace App\Modules\Place\Resources;

use App\Modules\Place\Models\OperatingHour;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin OperatingHour
 */
class OperatingHourResource extends JsonResource
{
    /** Index = day_of_week (0 = Sunday). */
    public const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'day_of_week' => $this->day_of_week,
            'day_name' => self::DAY_NAMES[$this->day_of_week] ?? null,
            'opens_at' => self::hhmm($this->opens_at),
            'closes_at' => self::hhmm($this->closes_at),
            'is_closed' => $this->is_closed,
            'is_overnight' => $this->isOvernight(),
            'is_all_day' => $this->isAllDay(),
        ];
    }

    private static function hhmm(?string $time): ?string
    {
        return $time === null ? null : substr($time, 0, 5);
    }
}
