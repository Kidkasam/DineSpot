<?php

namespace App\Modules\Place\Resources;

use App\Modules\Place\Models\PlaceImage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PlaceImage
 */
class PlaceImageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'image_url' => $this->image_url,
            'is_cover' => $this->is_cover,
            'display_order' => $this->display_order,
        ];
    }
}
