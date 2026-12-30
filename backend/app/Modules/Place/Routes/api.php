<?php

use App\Modules\Place\Controllers\MenuController;
use App\Modules\Place\Controllers\OperatingHourController;
use App\Modules\Place\Controllers\OwnerPlaceController;
use App\Modules\Place\Controllers\PlaceController;
use App\Modules\Place\Controllers\PlaceImageController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Place module routes
|--------------------------------------------------------------------------
| Loaded by PlaceServiceProvider under the /api/v1 prefix and `api` group.
| Owner routes resolve {place} by slug; authorization (owner or admin,
| HTTP 403 otherwise) happens in each FormRequest through PlacePolicy.
*/

Route::get('places/{slug}', [PlaceController::class, 'show'])
    ->where('slug', '[A-Za-z0-9\-]+')
    ->name('places.show');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('places', [OwnerPlaceController::class, 'store'])->name('places.store');
    Route::put('places/{place:slug}', [OwnerPlaceController::class, 'update'])->name('places.update');
    Route::put('places/{place:slug}/hours', [OperatingHourController::class, 'update'])->name('places.hours.update');
    Route::post('places/{place:slug}/menu-sections', [MenuController::class, 'storeSection'])->name('places.menu-sections.store');
    Route::post('places/{place:slug}/menu-items', [MenuController::class, 'storeItem'])->name('places.menu-items.store');
    Route::put('places/{place:slug}/menu-items/{menuItem}', [MenuController::class, 'updateItem'])
        ->scopeBindings()
        ->name('places.menu-items.update');
    Route::post('places/{place:slug}/images', [PlaceImageController::class, 'store'])->name('places.images.store');
});

// Ownership claim routes (Frezer, feature/review-claims) live in their own file.
if (file_exists(__DIR__.'/claims.php')) {
    require __DIR__.'/claims.php';
}
