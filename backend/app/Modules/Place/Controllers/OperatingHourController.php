<?php

namespace App\Modules\Place\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Place\Actions\CheckIsOpenNowAction;
use App\Modules\Place\Actions\UpdateOperatingHoursAction;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Requests\UpdateHoursRequest;
use App\Modules\Place\Resources\OperatingHourResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OperatingHourController extends Controller
{
    /**
     * PUT /api/v1/places/{slug}/hours (owner of this place / admin)
     */
    public function update(
        UpdateHoursRequest $request,
        Place $place,
        UpdateOperatingHoursAction $updateHours,
        CheckIsOpenNowAction $checkIsOpenNow,
    ): AnonymousResourceCollection {
        $hours = $updateHours->execute($place, $request->days());
        $isOpen = $checkIsOpenNow->execute($hours);

        return OperatingHourResource::collection($hours)->additional([
            'meta' => [
                'timezone' => CheckIsOpenNowAction::TIMEZONE,
                'is_open' => $isOpen,
                'open_status' => CheckIsOpenNowAction::status($isOpen),
            ],
        ]);
    }
}
