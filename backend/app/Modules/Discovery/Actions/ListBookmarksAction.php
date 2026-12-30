<?php

namespace App\Modules\Discovery\Actions;

use App\Modules\Discovery\Models\PlaceBookmark;
use App\Modules\Place\Actions\CheckIsOpenNowAction;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Lists all active dining venues bookmarked by the authenticated user.
 */
class ListBookmarksAction
{
    public function __construct(private readonly CheckIsOpenNowAction $openNowChecker) {}

    public function execute(int $userId): Collection
    {
        $now = CarbonImmutable::now(CheckIsOpenNowAction::TIMEZONE);

        return PlaceBookmark::query()
            ->where('user_id', $userId)
            ->whereHas('place', fn ($query) => $query->active())
            ->with([
                'place.categories:id,name,slug,icon',
                'place.images',
                'place.operatingHours',
            ])
            ->latest('id')
            ->get()
            ->each(function (PlaceBookmark $bookmark) use ($now): void {
                if ($bookmark->place !== null) {
                    $isOpen = $this->openNowChecker->execute($bookmark->place->operatingHours, $now);
                    $bookmark->place->setAttribute('is_open', $isOpen);
                    $bookmark->place->setAttribute('open_status', CheckIsOpenNowAction::status($isOpen));
                }
            });
    }
}
