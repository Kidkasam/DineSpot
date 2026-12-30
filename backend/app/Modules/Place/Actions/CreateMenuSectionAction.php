<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\Models\MenuSection;
use App\Modules\Place\Models\Place;

class CreateMenuSectionAction
{
    /**
     * Add a section; without an explicit position it goes after the last one.
     */
    public function execute(Place $place, string $name, ?int $displayOrder = null): MenuSection
    {
        $displayOrder ??= ((int) $place->menuSections()->reorder()->max('display_order')) + 1;

        return $place->menuSections()->create([
            'name' => trim($name),
            'display_order' => $displayOrder,
        ]);
    }
}
