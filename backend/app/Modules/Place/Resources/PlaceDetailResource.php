<?php

namespace App\Modules\Place\Resources;

use App\Modules\Place\Actions\CheckIsOpenNowAction;
use App\Modules\Place\Models\Place;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Full public venue page payload.
 *
 * Fields are whitelisted on purpose: verification_doc_ref (claims KYC data),
 * the raw location geography and the owner's user id are NEVER exposed.
 *
 * @mixin Place
 */
class PlaceDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // Computed columns exist only when the query/action added them.
        $attributes = $this->resource->getAttributes();
        $hasOpenStatus = array_key_exists('is_open', $attributes);
        $hasDistance = array_key_exists('distance_km', $attributes) && $attributes['distance_km'] !== null;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'address' => $this->address,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'phone' => $this->phone,
            'website' => $this->website,
            'is_active' => $this->is_active,
            'is_verified' => $this->is_verified,
            'data_source' => $this->source_external_id !== null ? 'openstreetmap' : 'owner',
            'distance_km' => $this->when(
                $hasDistance,
                fn () => round((float) $attributes['distance_km'], 2)
            ),
            'timezone' => CheckIsOpenNowAction::TIMEZONE,
            'is_open' => $this->when($hasOpenStatus, fn () => $this->is_open),
            'open_status' => $this->when(
                $hasOpenStatus,
                fn () => CheckIsOpenNowAction::status($this->is_open)
            ),
            'hours' => OperatingHourResource::collection($this->whenLoaded('operatingHours')),
            'menu_sections' => MenuSectionResource::collection($this->whenLoaded('menuSections')),
            'images' => PlaceImageResource::collection($this->whenLoaded('images')),
            'categories' => $this->whenLoaded('categories', fn () => $this->categories->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'icon' => $category->icon,
            ])->values()),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
