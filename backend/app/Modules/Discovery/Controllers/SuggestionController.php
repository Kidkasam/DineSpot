<?php

namespace App\Modules\Discovery\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Discovery\Contracts\DiscoveryQueryInterface;
use App\Modules\Discovery\Requests\SuggestionRequest;
use Illuminate\Http\JsonResponse;

class SuggestionController extends Controller
{
    public function __construct(private readonly DiscoveryQueryInterface $discovery) {}

    /**
     * GET /api/v1/discovery/suggestions
     */
    public function index(SuggestionRequest $request): JsonResponse
    {
        $suggestions = $this->discovery->suggest($request->toDTO());

        return response()->json(['data' => $suggestions]);
    }
}
