<?php

namespace App\Modules\Place\Services;

use Illuminate\Contracts\Container\Container;
use Illuminate\Support\Facades\DB;

/**
 * Integration point with the shared search cache.
 *
 * SearchCacheService (Discovery module, owned by Bilal on feature/osm-etl)
 * exposes bumpVersion() to invalidate cached searches on Redis and DB cache
 * stores. Until that service is merged this is a safe no-op, so the Place
 * module does not have to build a parallel cache layer.
 */
class PlaceSearchCacheInvalidator
{
    public const SEARCH_CACHE_SERVICE = 'App\\Modules\\Discovery\\Services\\SearchCacheService';

    public function __construct(private readonly Container $container) {}

    /**
     * Flush stale search results once the surrounding transaction commits
     * (immediately when no transaction is open).
     */
    public function flushAfterCommit(): void
    {
        DB::afterCommit(fn () => $this->flush());
    }

    public function flush(): void
    {
        if (! class_exists(self::SEARCH_CACHE_SERVICE)) {
            return;
        }

        $this->container->make(self::SEARCH_CACHE_SERVICE)->bumpVersion();
    }
}
