<?php

namespace App\Modules\Place\Resources;

use App\Modules\Place\Models\MenuSection;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin MenuSection
 */
class MenuSectionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'display_order' => $this->display_order,
            'items' => MenuItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
