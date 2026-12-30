<?php

use App\Modules\Discovery\Controllers\BookmarkController;
use App\Modules\Discovery\Controllers\CategoryController;
use App\Modules\Discovery\Controllers\SearchController;
use App\Modules\Discovery\Controllers\SuggestionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Discovery module routes
|--------------------------------------------------------------------------
| Loaded by DiscoveryServiceProvider under /api/v1 and the `api` middleware.
*/

Route::get('discovery/search', [SearchController::class, 'index'])
    ->name('discovery.search');

Route::get('discovery/suggestions', [SuggestionController::class, 'index'])
    ->name('discovery.suggestions');

Route::get('categories', [CategoryController::class, 'index'])
    ->name('discovery.categories');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('bookmarks', [BookmarkController::class, 'index'])
        ->name('discovery.bookmarks.index');

    Route::post('places/{slug}/bookmark', [BookmarkController::class, 'toggle'])
        ->where('slug', '[A-Za-z0-9\-]+')
        ->name('discovery.bookmarks.toggle');
});
