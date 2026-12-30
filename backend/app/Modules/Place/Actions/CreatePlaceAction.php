<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\DTOs\CreatePlaceDTO;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Services\PlaceSearchCacheInvalidator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreatePlaceAction
{
    private const SLUG_MAX_LENGTH = 160;

    public function __construct(private readonly PlaceSearchCacheInvalidator $searchCache) {}

    /**
     * Create a venue owned by $ownerId with a unique slug and a geography point.
     */
    public function execute(CreatePlaceDTO $dto, int $ownerId): Place
    {
        $place = DB::transaction(function () use ($dto, $ownerId) {
            $place = Place::create([
                ...$dto->toAttributes(),
                'user_id' => $ownerId,
                'slug' => $this->uniqueSlug($dto->name),
                'is_active' => true,
                'is_verified' => false,
            ]);

            $place->syncLocation();

            return $place;
        });

        $this->searchCache->flushAfterCommit();

        return $place->refresh();
    }

    /**
     * "Tomoca Coffee" -> "tomoca-coffee", then "tomoca-coffee-2", "-3", ...
     * One bound LIKE query collects existing variants; the UNIQUE index on
     * places.slug still guards against a concurrent insert.
     */
    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $base = $base === '' ? 'place' : rtrim(Str::substr($base, 0, self::SLUG_MAX_LENGTH), '-');

        $taken = Place::query()
            ->where('slug', $base)
            ->orWhere('slug', 'like', $base.'-%')
            ->pluck('slug')
            ->flip();

        if (! $taken->has($base)) {
            return $base;
        }

        $suffix = 2;
        while ($taken->has($base.'-'.$suffix)) {
            $suffix++;
        }

        return $base.'-'.$suffix;
    }
}
