<?php

namespace App\Modules\Place\DTOs;

/**
 * Validated input for creating a venue listing.
 */
final readonly class CreatePlaceDTO
{
    public function __construct(
        public string $name,
        public float $latitude,
        public float $longitude,
        public ?string $address = null,
        public ?string $phone = null,
        public ?string $website = null,
    ) {}

    /**
     * @param  array<string, mixed>  $data  Output of StorePlaceRequest::validated()
     */
    public static function fromArray(array $data): self
    {
        return new self(
            name: trim((string) $data['name']),
            latitude: (float) $data['latitude'],
            longitude: (float) $data['longitude'],
            address: self::nullableString($data['address'] ?? null),
            phone: self::nullableString($data['phone'] ?? null),
            website: self::nullableString($data['website'] ?? null),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toAttributes(): array
    {
        return [
            'name' => $this->name,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'address' => $this->address,
            'phone' => $this->phone,
            'website' => $this->website,
        ];
    }

    private static function nullableString(mixed $value): ?string
    {
        $value = is_string($value) ? trim($value) : null;

        return $value === '' ? null : $value;
    }
}
