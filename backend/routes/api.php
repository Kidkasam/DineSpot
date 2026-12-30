<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| DineSpot API Routes (/api/v1)
|--------------------------------------------------------------------------
| Module routes are loaded automatically by each module's ServiceProvider
| from app/Modules/<Module>/Routes/api.php.
*/

Route::prefix('v1')->group(function () {
    Route::get('/health', function () {
        return response()->json([
            'status' => 'ok',
            'service' => config('app.name'),
            'timezone' => config('app.timezone'),
        ]);
    });
});
