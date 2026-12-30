<?php

namespace App\Modules\Discovery\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Discovery\Contracts\DiscoveryQueryInterface;
use App\Modules\Discovery\Requests\SearchPlacesRequest;
use App\Modules\Discovery\Resources\SearchResultResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SearchController extends Controller
{
    public function __construct(private readonly DiscoveryQueryInterface $discovery) {}

    /**
     * GET /api/v1/discovery/search
     */
    public function index(SearchPlacesRequest $request): AnonymousResourceCollection
    {
        $results = $this->discovery->search($request->toDTO());

        return SearchResultResource::collection($results);
    }
}
