<?php

namespace App\Modules\Discovery\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Discovery\Contracts\DiscoveryQueryInterface;
use App\Modules\Discovery\Resources\CategoryResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    public function __construct(private readonly DiscoveryQueryInterface $discovery) {}

    /**
     * GET /api/v1/categories
     */
    public function index(): AnonymousResourceCollection
    {
        return CategoryResource::collection($this->discovery->activeCategories());
    }
}
