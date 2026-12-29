<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\Models\OperatingHour;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * Live "Open Now" rule, always evaluated in Africa/Addis_Ababa (UTC+3).
 *
 * With weekday d (0 = Sunday) and local time t, yesterday d' = (d + 6) mod 7:
 *
 *   open = (open_d <= t < close_d)                       daytime shift
 *       or (open_d > close_d and t >= open_d)            overnight shift starting today
 *       or (open_d' > close_d' and t < close_d')         overnight shift carried from yesterday
 *
 * Only today's and yesterday's rows are read (O(1) lookup).
 *
 * Data conventions (shared with the OSM parser and tests):
 * - no rows at all            -> null ("Hours not listed", never guessed)
 * - is_closed = true          -> closed that day
 * - no row for today          -> closed today (OSM: days not listed are closed)
 * - row with missing times    -> null for that day (unknown, not guessed)
 * - opens_at = closes_at      -> open all day (24 hours)
 */
class CheckIsOpenNowAction
{
    public const TIMEZONE = 'Africa/Addis_Ababa';

    public const STATUS_OPEN = 'open';

    public const STATUS_CLOSED = 'closed';

    public const STATUS_NOT_LISTED = 'hours_not_listed';

    /**
     * @param  iterable<OperatingHour>  $hours  The place's operating_hours rows (all 7 or just today + yesterday)
     * @return bool|null true = open, false = closed, null = hours not listed
     */
    public function execute(iterable $hours, ?CarbonInterface $at = null): ?bool
    {
        $byDay = [];
        foreach ($hours as $row) {
            $byDay[(int) $row->day_of_week] = $row;
        }

        if ($byDay === []) {
            return null;
        }

        $now = $this->localTime($at);
        [$today, $yesterday] = $this->relevantDays($now);
        $seconds = ($now->hour * 3600) + ($now->minute * 60) + $now->second;

        $previous = $byDay[$yesterday] ?? null;
        if ($previous !== null && $previous->isOvernight() && $seconds < $previous->closesAtSeconds()) {
            return true;
        }

        $current = $byDay[$today] ?? null;
        if ($current === null || $current->is_closed) {
            return false;
        }

        if (! $current->hasTimes()) {
            return null;
        }

        if ($current->isAllDay()) {
            return true;
        }

        $opens = $current->opensAtSeconds();
        $closes = $current->closesAtSeconds();

        if ($opens < $closes) {
            return $opens <= $seconds && $seconds < $closes;
        }

        return $seconds >= $opens;
    }

    /**
     * Weekday numbers (0 = Sunday) for today and yesterday in Addis Ababa.
     *
     * @return array{0: int, 1: int}
     */
    public function relevantDays(?CarbonInterface $at = null): array
    {
        $today = $this->localTime($at)->dayOfWeek;

        return [$today, ($today + 6) % 7];
    }

    public static function status(?bool $isOpen): string
    {
        return match ($isOpen) {
            true => self::STATUS_OPEN,
            false => self::STATUS_CLOSED,
            null => self::STATUS_NOT_LISTED,
        };
    }

    private function localTime(?CarbonInterface $at): CarbonImmutable
    {
        return $at === null
            ? CarbonImmutable::now(self::TIMEZONE)
            : CarbonImmutable::instance($at)->setTimezone(self::TIMEZONE);
    }
}
