<?php

namespace App\Modules\Place\Models;

use App\Models\User;
use App\Modules\Discovery\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Facades\DB;

/**
 * Dining venue aggregate root.
 *
 * Every spatial expression binds coordinates as parameters, always in
 * PostGIS (lng, lat) order: ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography.
 */
class Place extends Model
{
    /** SQL for a bound WGS-84 point. Bindings: [lng, lat]. */
    public const POINT_SQL = 'ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography';

    protected $fillable = [
        'user_id',
        'name',
        'slug',
        'address',
        'latitude',
        'longitude',
        'phone',
        'website',
        'is_active',
        'is_verified',
        'source_external_id',
    ];

    /**
     * `location` is raw WKB and only useful inside SQL. `verification_doc_ref`
     * (added by the claims migration) is private KYC data and must never be
     * serialized, even by accident.
     *
     * @var list<string>
     */
    protected $hidden = [
        'location',
        'verification_doc_ref',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'is_active' => 'boolean',
            'is_verified' => 'boolean',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function operatingHours(): HasMany
    {
        return $this->hasMany(OperatingHour::class)->orderBy('day_of_week');
    }

    public function menuSections(): HasMany
    {
        return $this->hasMany(MenuSection::class)->orderBy('display_order')->orderBy('id');
    }

    public function menuItems(): HasManyThrough
    {
        return $this->hasManyThrough(MenuItem::class, MenuSection::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(PlaceImage::class)
            ->orderByDesc('is_cover')
            ->orderBy('display_order')
            ->orderBy('id');
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'category_place', 'place_id', 'category_id');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('places.is_active', true);
    }

    /**
     * Keep only places within $radiusKm of the given point (uses the GiST index).
     */
    public function scopeWithinRadius(Builder $query, float $lat, float $lng, float $radiusKm): Builder
    {
        return $query
            ->whereNotNull('places.location')
            ->whereRaw(
                'ST_DWithin(places.location, '.self::POINT_SQL.', ?)',
                [$lng, $lat, $radiusKm * 1000.0]
            );
    }

    /**
     * Add a `distance_km` column measured on the spheroid from the given point.
     */
    public function scopeWithDistanceTo(Builder $query, float $lat, float $lng): Builder
    {
        if ($query->getQuery()->columns === null) {
            $query->select('places.*');
        }

        return $query->selectRaw(
            'ST_Distance(places.location, '.self::POINT_SQL.') / 1000.0 AS distance_km',
            [$lng, $lat]
        );
    }

    /**
     * Recompute `location` from the stored latitude/longitude with bound parameters.
     */
    public function syncLocation(): void
    {
        DB::update(
            'UPDATE places SET location = '.self::POINT_SQL.' WHERE id = ?',
            [(float) $this->longitude, (float) $this->latitude, $this->getKey()]
        );
    }
}
