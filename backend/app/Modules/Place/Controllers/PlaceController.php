<?php

namespace App\Modules\Place\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Place\Actions\GetPlaceDetailAction;
use App\Modules\Place\Resources\PlaceDetailResource;
use Illuminate\Http\Request;

class PlaceController extends Controller
{
    /**
     * GET /api/v1/places/{slug}?lat=&lng=
     * Public venue detail. Passing both lat and lng adds distance_km.
     */
    public function show(Request $request, string $slug, GetPlaceDetailAction $getPlaceDetail): PlaceDetailResource
    {
        $validated = $request->validate([
            'lat' => ['nullable', 'required_with:lng', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'required_with:lat', 'numeric', 'between:-180,180'],
        ]);

        $place = $getPlaceDetail->execute(
            $slug,
            isset($validated['lat']) ? (float) $validated['lat'] : null,
            isset($validated['lng']) ? (float) $validated['lng'] : null,
        );

        return new PlaceDetailResource($place);
    }
}
