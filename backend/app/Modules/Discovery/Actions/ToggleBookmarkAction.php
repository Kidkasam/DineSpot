<?php

namespace App\Modules\Discovery\Actions;

use App\Modules\Discovery\Models\PlaceBookmark;
use App\Modules\Place\Models\Place;
use Illuminate\Support\Facades\DB;

/**
 * Idempotently toggles a user's bookmark on an active venue by slug.
 */
class ToggleBookmarkAction
{
    /**
     * @return array{bookmarked: bool, place_slug: string}
     */
    public function execute(int $userId, string $placeSlug): array
    {
        $place = Place::query()
            ->active()
            ->where('slug', $placeSlug)
            ->firstOrFail();

        $bookmarked = DB::transaction(function () use ($userId, $place): bool {
            $existing = PlaceBookmark::query()
                ->where('user_id', $userId)
                ->where('place_id', $place->getKey())
                ->lockForUpdate()
                ->first();

            if ($existing !== null) {
                $existing->delete();

                return false;
            }

            PlaceBookmark::create([
                'user_id' => $userId,
                'place_id' => $place->getKey(),
            ]);

            return true;
        });

        return [
            'bookmarked' => $bookmarked,
            'place_slug' => $place->slug,
        ];
    }
}
