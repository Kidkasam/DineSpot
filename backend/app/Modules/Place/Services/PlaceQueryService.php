<?php

namespace App\Modules\Place\Services;

use App\Modules\Place\Actions\CheckIsOpenNowAction;
use App\Modules\Place\Contracts\PlaceQueryInterface;
use App\Modules\Place\Models\Place;
use Carbon\CarbonInterface;

class PlaceQueryService implements PlaceQueryInterface
{
    public function __construct(private readonly CheckIsOpenNowAction $checkIsOpenNow) {}

    public function findActiveBySlug(string $slug): ?Place
    {
        return Place::query()->active()->where('places.slug', $slug)->first();
    }

    public function findBySlug(string $slug): ?Place
    {
        return Place::query()->where('places.slug', $slug)->first();
    }

    public function isOpenNow(Place $place, ?CarbonInterface $at = null): ?bool
    {
        if ($place->relationLoaded('operatingHours')) {
            return $this->checkIsOpenNow->execute($place->operatingHours, $at);
        }

        // Only today's and yesterday's rows can decide the status: O(1) rows.
        $rows = $place->operatingHours()
            ->whereIn('day_of_week', $this->checkIsOpenNow->relevantDays($at))
            ->get();

        if ($rows->isEmpty()) {
            // Distinguish "no schedule at all" (null) from "closed on these days".
            return $place->operatingHours()->exists() ? false : null;
        }

        return $this->checkIsOpenNow->execute($rows, $at);
    }
}
