<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\Models\Place;
use Illuminate\Database\Eloquent\ModelNotFoundException;

/**
 * Load everything the public venue page needs in a fixed number of queries.
 */
class GetPlaceDetailAction
{
    public function __construct(private readonly CheckIsOpenNowAction $checkIsOpenNow) {}

    /**
     * @throws ModelNotFoundException when no active place has this slug
     */
    public function execute(string $slug, ?float $lat = null, ?float $lng = null): Place
    {
        $query = Place::query()
            ->active()
            ->where('places.slug', $slug)
            ->with([
                'operatingHours',
                'menuSections.items',
                'images',
                'categories' => fn ($q) => $q->where('categories.is_active', true)->orderBy('categories.name'),
            ]);

        if ($lat !== null && $lng !== null) {
            $query->withDistanceTo($lat, $lng);
        }

        $place = $query->firstOrFail();
        $place->setAttribute('is_open', $this->checkIsOpenNow->execute($place->operatingHours));

        return $place;
    }
}
