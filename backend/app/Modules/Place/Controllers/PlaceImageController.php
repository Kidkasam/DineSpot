<?php

namespace App\Modules\Place\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Place\Actions\UploadPlaceImageAction;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Requests\UploadPlaceImageRequest;
use App\Modules\Place\Resources\PlaceImageResource;
use Illuminate\Http\JsonResponse;

class PlaceImageController extends Controller
{
    /**
     * POST /api/v1/places/{slug}/images (multipart: image, is_cover?, display_order?)
     */
    public function store(UploadPlaceImageRequest $request, Place $place, UploadPlaceImageAction $uploadImage): JsonResponse
    {
        $image = $uploadImage->execute(
            $place,
            $request->file('image'),
            $request->boolean('is_cover'),
            $request->validated('display_order'),
        );

        return (new PlaceImageResource($image))->response()->setStatusCode(201);
    }
}
