<?php

namespace App\Modules\Discovery\Actions;

use App\Modules\Discovery\DTOs\SearchFilterDTO;
use App\Modules\Place\Actions\CheckIsOpenNowAction;
use App\Modules\Place\Models\Place;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Container\Container;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Core geospatial search action backed by PostGIS ST_DWithin and <-> k-NN.
 *
 * Every user-supplied coordinate, radius, keyword, and price is bound as a
 * query parameter — no string interpolation enters raw SQL.
 */
class SearchPlacesAction
{
    public const SEARCH_CACHE_SERVICE = 'App\\Modules\\Discovery\\Services\\SearchCacheService';

    public function __construct(
        private readonly CheckIsOpenNowAction $openNowChecker,
        private readonly Container $container,
    ) {}

    public function execute(SearchFilterDTO $filters): LengthAwarePaginator
    {
        if ($this->hasSearchCache()) {
            $cache = $this->container->make(self::SEARCH_CACHE_SERVICE);
            if (method_exists($cache, 'remember')) {
                return $cache->remember($filters, fn () => $this->runQuery($filters));
            }
        }

        return $this->runQuery($filters);
    }

    private function runQuery(SearchFilterDTO $filters): LengthAwarePaginator
    {
        $now = CarbonImmutable::now(CheckIsOpenNowAction::TIMEZONE);

        $query = Place::query()
            ->active()
            ->select('places.*')
            ->with([
                'categories:id,name,slug,icon',
                'images',
                'operatingHours',
            ]);

        if ($filters->hasCoordinates()) {
            $query->withinRadius($filters->lat, $filters->lng, $filters->radiusKm)
                ->withDistanceTo($filters->lat, $filters->lng);
        }

        if ($filters->query !== null) {
            $this->applyKeywordFilter($query, $filters->query);
        }

        if ($filters->categorySlug !== null) {
            $categorySlug = $filters->categorySlug;
            $query->whereHas('categories', fn (Builder $q) => $q->where('slug', $categorySlug));
        }

        if ($filters->amenitySlugs !== []) {
            $this->applyAmenityFilter($query, $filters->amenitySlugs);
        }

        if ($filters->minPrice !== null || $filters->maxPrice !== null) {
            $this->applyPriceFilter($query, $filters->minPrice, $filters->maxPrice);
        }

        if ($filters->hasPhoto) {
            $query->whereHas('images');
        }

        if ($filters->openNow) {
            $this->applyOpenNowFilter($query, $now);
        }

        $this->applySort($query, $filters);

        $paginator = $query->paginate(
            perPage: $filters->perPage,
            page: $filters->page,
        );

        // Attach computed live Open Now state without extra per-row DB queries.
        $paginator->getCollection()->each(function (Place $place) use ($now): void {
            $isOpen = $this->openNowChecker->execute($place->operatingHours, $now);
            $place->setAttribute('is_open', $isOpen);
            $place->setAttribute('open_status', CheckIsOpenNowAction::status($isOpen));
        });

        return $paginator;
    }

    private function applyKeywordFilter(Builder $query, string $keyword): void
    {
        $like = '%'.addcslashes($keyword, '\\%_').'%';

        $query->where(function (Builder $q) use ($like): void {
            $q->whereRaw('places.name ILIKE ?', [$like])
                ->orWhereRaw('COALESCE(places.address, \'\') ILIKE ?', [$like])
                ->orWhereExists(function ($sub) use ($like): void {
                    $sub->select(DB::raw(1))
                        ->from('menu_sections')
                        ->join('menu_items', 'menu_items.menu_section_id', '=', 'menu_sections.id')
                        ->whereColumn('menu_sections.place_id', 'places.id')
                        ->where('menu_items.is_available', true)
                        ->whereRaw('menu_items.name ILIKE ?', [$like]);
                });
        });
    }

    /**
     * Require every requested amenity slug using bound EXISTS checks
     * (avoids modifying Place model owned by Woldemedihn).
     *
     * @param  string[]  $amenitySlugs
     */
    private function applyAmenityFilter(Builder $query, array $amenitySlugs): void
    {
        foreach ($amenitySlugs as $slug) {
            $query->whereExists(function ($sub) use ($slug): void {
                $sub->select(DB::raw(1))
                    ->from('amenity_place')
                    ->join('amenities', 'amenities.id', '=', 'amenity_place.amenity_id')
                    ->whereColumn('amenity_place.place_id', 'places.id')
                    ->where('amenities.slug', $slug);
            });
        }
    }

    private function applyPriceFilter(Builder $query, ?float $minPrice, ?float $maxPrice): void
    {
        $query->whereExists(function ($sub) use ($minPrice, $maxPrice): void {
            $sub->select(DB::raw(1))
                ->from('menu_sections')
                ->join('menu_items', 'menu_items.menu_section_id', '=', 'menu_sections.id')
                ->whereColumn('menu_sections.place_id', 'places.id')
                ->where('menu_items.is_available', true);

            if ($minPrice !== null) {
                $sub->where('menu_items.price', '>=', $minPrice);
            }
            if ($maxPrice !== null) {
                $sub->where('menu_items.price', '<=', $maxPrice);
            }
        });
    }

    /**
     * Filter open venues directly in SQL so pagination counts stay exact.
     * Matches CheckIsOpenNowAction's Africa/Addis_Ababa (UTC+3) overnight rule:
     *   - Daytime shift: today.opens_at <= t < today.closes_at
     *   - 24-hour shift: today.opens_at = today.closes_at
     *   - Overnight start: today.opens_at > today.closes_at AND t >= today.opens_at
     *   - Overnight carryover: yesterday.opens_at > yesterday.closes_at AND t < yesterday.closes_at
     */
    private function applyOpenNowFilter(Builder $query, CarbonImmutable $now): void
    {
        [$today, $yesterday] = $this->openNowChecker->relevantDays($now);
        $time = $now->format('H:i:s');

        $query->where(function (Builder $outer) use ($today, $yesterday, $time): void {
            $outer->whereExists(function ($sub) use ($today, $time): void {
                $sub->select(DB::raw(1))
                    ->from('operating_hours as oh_today')
                    ->whereColumn('oh_today.place_id', 'places.id')
                    ->where('oh_today.day_of_week', $today)
                    ->where('oh_today.is_closed', false)
                    ->whereNotNull('oh_today.opens_at')
                    ->whereNotNull('oh_today.closes_at')
                    ->whereRaw(
                        '(oh_today.opens_at = oh_today.closes_at'
                        .' OR (oh_today.opens_at < oh_today.closes_at AND oh_today.opens_at <= ?::time AND ?::time < oh_today.closes_at)'
                        .' OR (oh_today.opens_at > oh_today.closes_at AND ?::time >= oh_today.opens_at))',
                        [$time, $time, $time]
                    );
            })->orWhereExists(function ($sub) use ($yesterday, $time): void {
                $sub->select(DB::raw(1))
                    ->from('operating_hours as oh_prev')
                    ->whereColumn('oh_prev.place_id', 'places.id')
                    ->where('oh_prev.day_of_week', $yesterday)
                    ->where('oh_prev.is_closed', false)
                    ->whereNotNull('oh_prev.opens_at')
                    ->whereNotNull('oh_prev.closes_at')
                    ->whereRaw(
                        'oh_prev.opens_at > oh_prev.closes_at AND ?::time < oh_prev.closes_at',
                        [$time]
                    );
            });
        });
    }

    private function applySort(Builder $query, SearchFilterDTO $filters): void
    {
        if ($filters->sort === 'newest') {
            $query->orderByDesc('places.created_at')->orderByDesc('places.id');

            return;
        }

        if ($filters->sort === 'rating' && Schema::hasTable('place_ratings')) {
            $query->selectSub(
                DB::table('place_ratings')
                    ->selectRaw('COALESCE(AVG(rating), 0)')
                    ->whereColumn('place_ratings.place_id', 'places.id'),
                'avg_rating'
            )->orderByDesc('avg_rating');

            if ($filters->hasCoordinates()) {
                $query->orderByRaw('places.location <-> '.Place::POINT_SQL, [$filters->lng, $filters->lat]);
            }

            return;
        }

        if ($filters->hasCoordinates()) {
            // Index-backed k-NN ordering using the GiST index on places.location.
            $query->orderByRaw('places.location <-> '.Place::POINT_SQL, [$filters->lng, $filters->lat]);

            return;
        }

        $query->orderBy('places.name');
    }

    private function hasSearchCache(): bool
    {
        return class_exists(self::SEARCH_CACHE_SERVICE)
            || $this->container->bound(self::SEARCH_CACHE_SERVICE);
    }
}
