<?php

namespace App\Modules\Discovery\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Discovery\Contracts\DiscoveryQueryInterface;
use App\Modules\Discovery\Resources\BookmarkResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BookmarkController extends Controller
{
    public function __construct(private readonly DiscoveryQueryInterface $discovery) {}

    /**
     * GET /api/v1/bookmarks
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $bookmarks = $this->discovery->userBookmarks((int) $request->user()->getKey());

        return BookmarkResource::collection($bookmarks);
    }

    /**
     * POST /api/v1/places/{slug}/bookmark
     */
    public function toggle(Request $request, string $slug): JsonResponse
    {
        $result = $this->discovery->toggleBookmark((int) $request->user()->getKey(), $slug);

        return response()->json(['data' => $result], $result['bookmarked'] ? 201 : 200);
    }
}
