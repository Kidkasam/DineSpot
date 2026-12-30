<?php

namespace App\Modules\Discovery\Policies;

use App\Models\User;
use App\Modules\Discovery\Models\PlaceBookmark;

/**
 * Ensures users can only view or delete their own saved venue bookmarks.
 */
class BookmarkPolicy
{
    public function view(User $user, PlaceBookmark $bookmark): bool
    {
        return (int) $bookmark->user_id === (int) $user->getKey();
    }

    public function delete(User $user, PlaceBookmark $bookmark): bool
    {
        return (int) $bookmark->user_id === (int) $user->getKey();
    }
}
