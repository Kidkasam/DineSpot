<?php

namespace App\Modules\Discovery\Actions;

use App\Modules\Discovery\Models\Category;
use Illuminate\Support\Collection;

/**
 * Returns active root categories along with their active child subcategories.
 */
class GetCategoriesAction
{
    public function execute(): Collection
    {
        return Category::query()
            ->active()
            ->roots()
            ->with(['children' => fn ($query) => $query->active()->orderBy('name')])
            ->orderBy('name')
            ->get();
    }
}
