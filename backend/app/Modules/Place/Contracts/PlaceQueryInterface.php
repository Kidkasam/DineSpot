<?php

namespace App\Modules\Place\Contracts;

use App\Modules\Place\Models\Place;
use Carbon\CarbonInterface;

/**
 * Public read contract of the Place module. Other modules (Discovery,
 * Review, claims) depend on this abstraction instead of Place internals.
 */
interface PlaceQueryInterface
{
    /**
     * Active (publicly visible) place by its URL slug.
     */
    public function findActiveBySlug(string $slug): ?Place;

    /**
     * Place by slug regardless of status (owner tools, claims, admin).
     */
    public function findBySlug(string $slug): ?Place;

    /**
     * Live Open Now status in Africa/Addis_Ababa.
     *
     * @return bool|null true = open, false = closed, null = hours not listed
     */
    public function isOpenNow(Place $place, ?CarbonInterface $at = null): ?bool;
}
