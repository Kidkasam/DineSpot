<?php

namespace App\Modules\Discovery\Services;

use App\Modules\Discovery\Contracts\DiscoveryQueryInterface;
use App\Modules\Discovery\DTOs\SearchFilterDTO;
use App\Modules\Discovery\DTOs\SuggestionQueryDTO;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use RuntimeException;

/**
 * Service implementation backing DiscoveryQueryInterface.
 * Query methods delegate to Discovery Actions (wired in Day 3).
 */
class DiscoveryQueryService implements DiscoveryQueryInterface
{
    public function search(SearchFilterDTO $filters): LengthAwarePaginator
    {
        throw new RuntimeException('SearchPlacesAction is not implemented yet (scheduled for Day 3).');
    }

    public function suggest(SuggestionQueryDTO $query): Collection
    {
        throw new RuntimeException('GetSearchSuggestionsAction is not implemented yet (scheduled for Day 3).');
    }

    public function activeCategories(): Collection
    {
        throw new RuntimeException('GetCategoriesAction is not implemented yet (scheduled for Day 3).');
    }

    public function userBookmarks(int $userId): Collection
    {
        throw new RuntimeException('ListBookmarksAction is not implemented yet (scheduled for Day 3).');
    }

    public function toggleBookmark(int $userId, string $placeSlug): array
    {
        throw new RuntimeException('ToggleBookmarkAction is not implemented yet (scheduled for Day 3).');
    }
}
