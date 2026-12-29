<?php

namespace App\Modules\Discovery\DTOs;

/**
 * Immutable search criteria passed from Discovery requests into SearchPlacesAction.
 * Enforces safe numeric casts, allowed sort values, and the per_page <= 50 cap.
 */
final readonly class SearchFilterDTO
{
    public const MAX_PER_PAGE = 50;
    public const DEFAULT_PER_PAGE = 20;
    public const DEFAULT_RADIUS_KM = 5.0;
    public const MAX_RADIUS_KM = 25.0;
    public const ALLOWED_SORTS = ['distance', 'rating', 'newest'];

    /**
     * @param  string[]  $amenitySlugs
     */
    public function __construct(
        public ?float $lat = null,
        public ?float $lng = null,
        public float $radiusKm = self::DEFAULT_RADIUS_KM,
        public ?string $query = null,
        public ?string $categorySlug = null,
        public array $amenitySlugs = [],
        public bool $openNow = false,
        public ?float $minPrice = null,
        public ?float $maxPrice = null,
        public bool $hasPhoto = false,
        public string $sort = 'distance',
        public int $perPage = self::DEFAULT_PER_PAGE,
        public int $page = 1,
    ) {}

    /**
     * Build a validated DTO from request input.
     *
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        $lat = isset($data['lat']) && $data['lat'] !== '' ? (float) $data['lat'] : null;
        $lng = isset($data['lng']) && $data['lng'] !== '' ? (float) $data['lng'] : null;

        $radiusKm = isset($data['radius_km']) && $data['radius_km'] !== ''
            ? max(0.1, min(self::MAX_RADIUS_KM, (float) $data['radius_km']))
            : self::DEFAULT_RADIUS_KM;

        $perPage = isset($data['per_page'])
            ? max(1, min(self::MAX_PER_PAGE, (int) $data['per_page']))
            : self::DEFAULT_PER_PAGE;

        $sort = isset($data['sort']) && in_array($data['sort'], self::ALLOWED_SORTS, true)
            ? (string) $data['sort']
            : 'distance';

        $amenities = $data['amenities'] ?? [];
        if (is_string($amenities)) {
            $amenities = array_filter(array_map('trim', explode(',', $amenities)));
        }

        $query = isset($data['q']) ? trim((string) $data['q']) : '';
        $category = isset($data['category']) ? trim((string) $data['category']) : '';

        return new self(
            lat: $lat,
            lng: $lng,
            radiusKm: $radiusKm,
            query: $query !== '' ? $query : null,
            categorySlug: $category !== '' ? $category : null,
            amenitySlugs: array_values(array_filter(array_map('strval', (array) $amenities))),
            openNow: filter_var($data['open_now'] ?? false, FILTER_VALIDATE_BOOLEAN),
            minPrice: isset($data['min_price']) && $data['min_price'] !== '' ? (float) $data['min_price'] : null,
            maxPrice: isset($data['max_price']) && $data['max_price'] !== '' ? (float) $data['max_price'] : null,
            hasPhoto: filter_var($data['has_photo'] ?? false, FILTER_VALIDATE_BOOLEAN),
            sort: $sort,
            perPage: $perPage,
            page: max(1, (int) ($data['page'] ?? 1)),
        );
    }

    public function hasCoordinates(): bool
    {
        return $this->lat !== null && $this->lng !== null;
    }

    public function radiusMeters(): float
    {
        return $this->radiusKm * 1000.0;
    }
}
