<?php

namespace App\Modules\Place\DTOs;

/**
 * Validated partial update of a venue. Only fields present in the request
 * are changed; sending null for an optional field clears it.
 *
 * The slug is intentionally not editable so shared venue URLs never break.
 */
final readonly class UpdatePlaceDTO
{
    public const EDITABLE_FIELDS = ['name', 'address', 'latitude', 'longitude', 'phone', 'website'];

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function __construct(public array $attributes) {}

    /**
     * @param  array<string, mixed>  $data  Output of UpdatePlaceRequest::validated()
     */
    public static function fromArray(array $data): self
    {
        $attributes = [];

        foreach (self::EDITABLE_FIELDS as $field) {
            if (! array_key_exists($field, $data)) {
                continue;
            }

            $value = $data[$field];
            $attributes[$field] = match ($field) {
                'latitude', 'longitude' => (float) $value,
                'name' => trim((string) $value),
                default => is_string($value) && trim($value) !== '' ? trim($value) : null,
            };
        }

        return new self($attributes);
    }

    public function isEmpty(): bool
    {
        return $this->attributes === [];
    }

    public function changesCoordinates(): bool
    {
        return array_key_exists('latitude', $this->attributes)
            || array_key_exists('longitude', $this->attributes);
    }
}
