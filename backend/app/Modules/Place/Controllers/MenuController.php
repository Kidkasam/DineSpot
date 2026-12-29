<?php

namespace App\Modules\Place\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Place\Actions\CreateMenuItemAction;
use App\Modules\Place\Actions\CreateMenuSectionAction;
use App\Modules\Place\Actions\UpdateMenuItemAction;
use App\Modules\Place\Models\MenuItem;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Requests\StoreMenuItemRequest;
use App\Modules\Place\Requests\StoreMenuSectionRequest;
use App\Modules\Place\Requests\UpdateMenuItemRequest;
use App\Modules\Place\Resources\MenuItemResource;
use App\Modules\Place\Resources\MenuSectionResource;
use Illuminate\Http\JsonResponse;

class MenuController extends Controller
{
    /**
     * POST /api/v1/places/{slug}/menu-sections (owner of this place / admin)
     */
    public function storeSection(
        StoreMenuSectionRequest $request,
        Place $place,
        CreateMenuSectionAction $createSection,
    ): JsonResponse {
        $section = $createSection->execute(
            $place,
            $request->validated('name'),
            $request->validated('display_order'),
        );

        return (new MenuSectionResource($section->load('items')))->response()->setStatusCode(201);
    }

    /**
     * POST /api/v1/places/{slug}/menu-items (owner of this place / admin)
     */
    public function storeItem(StoreMenuItemRequest $request, Place $place, CreateMenuItemAction $createItem): JsonResponse
    {
        $item = $createItem->execute($place, $request->validated());

        return (new MenuItemResource($item))->response()->setStatusCode(201);
    }

    /**
     * PUT /api/v1/places/{slug}/menu-items/{menuItem} (owner of this place / admin)
     */
    public function updateItem(
        UpdateMenuItemRequest $request,
        Place $place,
        MenuItem $menuItem,
        UpdateMenuItemAction $updateItem,
    ): MenuItemResource {
        return new MenuItemResource($updateItem->execute($menuItem, $request->validated()));
    }
}
