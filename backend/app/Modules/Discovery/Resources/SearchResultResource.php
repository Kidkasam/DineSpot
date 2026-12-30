<?php

namespace App\Modules\Discovery\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Whitelisted venue payload for Discovery search results.
 * Never exposes raw `location` WKB or private `verification_doc_ref`.
 */
class SearchResultResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $coverImage = $this->whenLoaded('images', fn () => $this->images->first()?->image_url);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'address' => $this->address,
            'latitude' => (float) $this->latitude,
            'longitude' => (float) $this->longitude,
            'is_verified' => (bool) $this->is_verified,
            'distance_km' => $this->distance_km !== null ? round((float) $this->distance_km, 2) : null,
            'is_open' => $this->is_open,
            'open_status' => $this->open_status,
            'cover_image_url' => $coverImage,
            'categories' => CategoryResource::collection($this->whenLoaded('categories')),
            'data_source' => $this->source_external_id !== null ? 'openstreetmap' : 'owner',
        ];
    }
}
