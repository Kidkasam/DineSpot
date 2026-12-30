<?php

namespace App\Modules\Discovery\Services;

use App\Modules\Discovery\Actions\GetCategoriesAction;
use App\Modules\Discovery\Actions\GetSearchSuggestionsAction;
use App\Modules\Discovery\Actions\ListBookmarksAction;
use App\Modules\Discovery\Actions\SearchPlacesAction;
use App\Modules\Discovery\Actions\ToggleBookmarkAction;
use App\Modules\Discovery\Contracts\DiscoveryQueryInterface;
use App\Modules\Discovery\DTOs\SearchFilterDTO;
use App\Modules\Discovery\DTOs\SuggestionQueryDTO;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

/**
 * Service implementation delegating DiscoveryQueryInterface calls to Actions.
 */
class DiscoveryQueryService implements DiscoveryQueryInterface
{
    public function __construct(
        private readonly SearchPlacesAction $searchPlaces,
        private readonly GetSearchSuggestionsAction $getSuggestions,
        private readonly GetCategoriesAction $getCategories,
        private readonly ListBookmarksAction $listBookmarks,
        private readonly ToggleBookmarkAction $toggleBookmark,
    ) {}

    public function search(SearchFilterDTO $filters): LengthAwarePaginator
    {
        return $this->searchPlaces->execute($filters);
    }

    public function suggest(SuggestionQueryDTO $query): Collection
    {
        return $this->getSuggestions->execute($query);
    }

    public function activeCategories(): Collection
    {
        return $this->getCategories->execute();
    }

    public function userBookmarks(int $userId): Collection
    {
        return $this->listBookmarks->execute($userId);
    }

    public function toggleBookmark(int $userId, string $placeSlug): array
    {
        return $this->toggleBookmark->execute($userId, $placeSlug);
    }
}
