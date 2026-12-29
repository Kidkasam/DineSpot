<?php

namespace App\Modules\Place\Policies;

use App\Modules\Place\Models\Place;
use Illuminate\Foundation\Auth\User as AuthUser;

/**
 * Venue owner tools: only the owning user or an admin may change a place.
 *
 * Roles follow the users.role column from docs/DB_SCHEMA.md
 * (diner | owner | admin), added by the Identity module.
 */
class PlacePolicy
{
    public const ROLE_OWNER = 'owner';

    public const ROLE_ADMIN = 'admin';

    public function create(AuthUser $user): bool
    {
        return in_array($user->getAttribute('role'), [self::ROLE_OWNER, self::ROLE_ADMIN], true);
    }

    /**
     * Covers venue details, hours, menus and photos.
     */
    public function update(AuthUser $user, Place $place): bool
    {
        if (self::isAdmin($user)) {
            return true;
        }

        return $place->user_id !== null
            && (int) $place->user_id === (int) $user->getAuthIdentifier();
    }

    public static function isAdmin(AuthUser $user): bool
    {
        return $user->getAttribute('role') === self::ROLE_ADMIN;
    }
}
