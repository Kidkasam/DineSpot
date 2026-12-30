<?php

namespace App\Modules\Place\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Place\Actions\CreatePlaceAction;
use App\Modules\Place\Actions\UpdatePlaceAction;
use App\Modules\Place\DTOs\CreatePlaceDTO;
use App\Modules\Place\DTOs\UpdatePlaceDTO;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Requests\StorePlaceRequest;
use App\Modules\Place\Requests\UpdatePlaceRequest;
use App\Modules\Place\Resources\PlaceDetailResource;
use Illuminate\Http\JsonResponse;

class OwnerPlaceController extends Controller
{
    /**
     * POST /api/v1/places (owner / admin)
     */
    public function store(StorePlaceRequest $request, CreatePlaceAction $createPlace): JsonResponse
    {
        $place = $createPlace->execute(
            CreatePlaceDTO::fromArray($request->validated()),
            (int) $request->user()->getAuthIdentifier(),
        );

        return (new PlaceDetailResource($place->load(['operatingHours', 'menuSections.items', 'images'])))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * PUT /api/v1/places/{slug} (owner of this place / admin, 403 otherwise)
     */
    public function update(UpdatePlaceRequest $request, Place $place, UpdatePlaceAction $updatePlace): PlaceDetailResource
    {
        $place = $updatePlace->execute($place, UpdatePlaceDTO::fromArray($request->validated()));

        return new PlaceDetailResource($place->load(['operatingHours', 'menuSections.items', 'images']));
    }
}
