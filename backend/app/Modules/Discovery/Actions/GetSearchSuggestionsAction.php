<?php

namespace App\Modules\Discovery\Actions;

use App\Modules\Discovery\DTOs\SuggestionQueryDTO;
use App\Modules\Place\Models\Place;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Returns fast autocomplete suggestions matching active venue names
 * and available menu items (parameterized ILIKE queries).
 */
class GetSearchSuggestionsAction
{
    public function execute(SuggestionQueryDTO $dto): Collection
    {
        $like = '%'.addcslashes($dto->query, '\\%_').'%';

        $placesQuery = Place::query()
            ->active()
            ->select(['places.id', 'places.name', 'places.slug'])
            ->whereRaw('places.name ILIKE ?', [$like]);

        if ($dto->lat !== null && $dto->lng !== null) {
            $placesQuery
                ->whereNotNull('places.location')
                ->withDistanceTo($dto->lat, $dto->lng)
                ->orderByRaw('places.location <-> '.Place::POINT_SQL, [$dto->lng, $dto->lat]);
        } else {
            $placesQuery->orderBy('places.name');
        }

        $placeSuggestions = $placesQuery
            ->limit($dto->limit)
            ->get()
            ->map(fn (Place $place) => [
                'type' => 'place',
                'label' => $place->name,
                'slug' => $place->slug,
                'distance_km' => $place->distance_km !== null ? round((float) $place->distance_km, 2) : null,
            ]);

        $remaining = max(0, $dto->limit - $placeSuggestions->count());
        if ($remaining === 0) {
            return $placeSuggestions->values();
        }

        $menuSuggestions = DB::table('menu_items')
            ->join('menu_sections', 'menu_sections.id', '=', 'menu_items.menu_section_id')
            ->join('places', 'places.id', '=', 'menu_sections.place_id')
            ->where('places.is_active', true)
            ->where('menu_items.is_available', true)
            ->whereRaw('menu_items.name ILIKE ?', [$like])
            ->select(['menu_items.name', 'places.slug'])
            ->distinct()
            ->orderBy('menu_items.name')
            ->limit($remaining)
            ->get()
            ->map(fn (object $item) => [
                'type' => 'menu_item',
                'label' => $item->name,
                'slug' => $item->slug,
                'distance_km' => null,
            ]);

        return $placeSuggestions->concat($menuSuggestions)->values();
    }
}
