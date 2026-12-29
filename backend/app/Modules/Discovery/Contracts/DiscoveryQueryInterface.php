<?php

namespace App\Modules\Discovery\Contracts;

use App\Modules\Discovery\DTOs\SearchFilterDTO;
use App\Modules\Discovery\DTOs\SuggestionQueryDTO;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

/**
 * Public contract for Discovery module queries so other modules
 * depend on an abstraction rather than concrete implementations.
 */
interface DiscoveryQueryInterface
{
    public function search(SearchFilterDTO $filters): LengthAwarePaginator;

    public function suggest(SuggestionQueryDTO $query): Collection;

    public function activeCategories(): Collection;

    public function userBookmarks(int $userId): Collection;

    /**
     * Toggle a bookmark for a user and venue slug.
     *
     * @return array{bookmarked: bool, place_slug: string}
     */
    public function toggleBookmark(int $userId, string $placeSlug): array;
}
