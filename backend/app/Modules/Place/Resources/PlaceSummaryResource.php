<?php

namespace App\Modules\Place\Resources;

use App\Modules\Place\Actions\CheckIsOpenNowAction;
use App\Modules\Place\Models\Place;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Compact venue card / map pin payload. Fields are whitelisted, so private
 * claim data such as verification_doc_ref can never leak.
 *
 * @mixin Place
 */
class PlaceSummaryResource extends JsonResource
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
            'is_verified' => $this->is_verified,
            'distance_km' => $this->when(
                $hasDistance,
                fn () => round((float) $attributes['distance_km'], 2)
            ),
            'is_open' => $this->when($hasOpenStatus, fn () => $this->is_open),
            'open_status' => $this->when(
                $hasOpenStatus,
                fn () => CheckIsOpenNowAction::status($this->is_open)
            ),
            'cover_image_url' => $this->whenLoaded(
                'images',
                fn () => $this->images->firstWhere('is_cover', true)?->image_url ?? $this->images->first()?->image_url
            ),
        ];
    }
}
