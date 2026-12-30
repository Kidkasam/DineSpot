<?php

namespace App\Modules\Discovery\DTOs;

/**
 * Immutable input DTO for autocomplete search suggestions.
 */
final readonly class SuggestionQueryDTO
{
    public const DEFAULT_LIMIT = 8;
    public const MAX_LIMIT = 15;

    public function __construct(
        public string $query,
        public int $limit = self::DEFAULT_LIMIT,
        public ?float $lat = null,
        public ?float $lng = null,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            query: trim((string) ($data['q'] ?? '')),
            limit: max(1, min(self::MAX_LIMIT, (int) ($data['limit'] ?? self::DEFAULT_LIMIT))),
            lat: isset($data['lat']) && $data['lat'] !== '' ? (float) $data['lat'] : null,
            lng: isset($data['lng']) && $data['lng'] !== '' ? (float) $data['lng'] : null,
        );
    }
}
