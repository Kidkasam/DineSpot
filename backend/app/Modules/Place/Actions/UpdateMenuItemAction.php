<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\Models\MenuItem;
use App\Modules\Place\Services\PlaceSearchCacheInvalidator;

class UpdateMenuItemAction
{
    private const EDITABLE_FIELDS = ['menu_section_id', 'name', 'price', 'description', 'image_url', 'is_available'];

    public function __construct(private readonly PlaceSearchCacheInvalidator $searchCache) {}

    /**
     * @param  array<string, mixed>  $data  Validated fields to change
     */
    public function execute(MenuItem $item, array $data): MenuItem
    {
        $changes = array_intersect_key($data, array_flip(self::EDITABLE_FIELDS));

        if (isset($changes['name'])) {
            $changes['name'] = trim($changes['name']);
        }

        if ($changes === []) {
            return $item;
        }

        $item->fill($changes)->save();
        $this->searchCache->flushAfterCommit();

        return $item->refresh();
    }
}
