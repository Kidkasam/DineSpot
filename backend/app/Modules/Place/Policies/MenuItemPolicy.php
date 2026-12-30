<?php

namespace App\Modules\Place\Policies;

use App\Modules\Place\Models\MenuItem;
use Illuminate\Foundation\Auth\User as AuthUser;

/**
 * A menu item may be edited by whoever may edit its place.
 */
class MenuItemPolicy
{
    public function __construct(private readonly PlacePolicy $placePolicy) {}

    public function update(AuthUser $user, MenuItem $menuItem): bool
    {
        $place = $menuItem->section?->place;

        return $place !== null && $this->placePolicy->update($user, $place);
    }
}
