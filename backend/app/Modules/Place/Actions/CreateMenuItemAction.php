<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\Models\MenuItem;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Services\PlaceSearchCacheInvalidator;

class CreateMenuItemAction
{
    public function __construct(private readonly PlaceSearchCacheInvalidator $searchCache) {}

    /**
     * @param  array{menu_section_id: int, name: string, price: numeric-string|float, description?: string|null, image_url?: string|null, is_available?: bool}  $data
     */
    public function execute(Place $place, array $data): MenuItem
    {
        // The section must belong to this place (also enforced by the request).
        $section = $place->menuSections()->whereKey($data['menu_section_id'])->firstOrFail();

        $item = $section->items()->create([
            'name' => trim($data['name']),
            'price' => $data['price'],
            'description' => $data['description'] ?? null,
            'image_url' => $data['image_url'] ?? null,
            'is_available' => $data['is_available'] ?? true,
        ]);

        // Menu names and prices feed the search filters.
        $this->searchCache->flushAfterCommit();

        return $item;
    }
}
