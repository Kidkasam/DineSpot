<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\DTOs\UpdatePlaceDTO;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Services\PlaceSearchCacheInvalidator;
use Illuminate\Support\Facades\DB;

class UpdatePlaceAction
{
    public function __construct(private readonly PlaceSearchCacheInvalidator $searchCache) {}

    /**
     * Apply owner edits, rebuild the geography point if coordinates moved and
     * invalidate cached searches so results never show stale venue data.
     */
    public function execute(Place $place, UpdatePlaceDTO $dto): Place
    {
        if ($dto->isEmpty()) {
            return $place;
        }

        DB::transaction(function () use ($place, $dto) {
            $place->fill($dto->attributes)->save();

            if ($dto->changesCoordinates() && $place->wasChanged(['latitude', 'longitude'])) {
                $place->syncLocation();
            }
        });

        $this->searchCache->flushAfterCommit();

        return $place->refresh();
    }
}
