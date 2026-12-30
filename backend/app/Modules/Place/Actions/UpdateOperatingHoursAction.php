<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\Models\OperatingHour;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Services\PlaceSearchCacheInvalidator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class UpdateOperatingHoursAction
{
    public function __construct(private readonly PlaceSearchCacheInvalidator $searchCache) {}

    /**
     * Upsert the full 7-day schedule on the (place_id, day_of_week) key.
     *
     * @param  list<array{day_of_week: int, is_closed: bool, opens_at: string|null, closes_at: string|null}>  $days
     * @return Collection<int, OperatingHour>
     */
    public function execute(Place $place, array $days): Collection
    {
        $rows = array_map(fn (array $day) => [
            'place_id' => $place->id,
            'day_of_week' => (int) $day['day_of_week'],
            'is_closed' => (bool) $day['is_closed'],
            'opens_at' => $day['is_closed'] ? null : $day['opens_at'],
            'closes_at' => $day['is_closed'] ? null : $day['closes_at'],
        ], $days);

        DB::transaction(function () use ($rows) {
            OperatingHour::query()->upsert(
                $rows,
                ['place_id', 'day_of_week'],
                ['is_closed', 'opens_at', 'closes_at']
            );
        });

        // Open Now filters in search depend on hours.
        $this->searchCache->flushAfterCommit();

        return $place->operatingHours()->get();
    }
}
