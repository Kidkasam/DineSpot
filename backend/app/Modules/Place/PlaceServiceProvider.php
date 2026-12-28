<?php

namespace App\Modules\Place;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class PlaceServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Bind Place contracts to services here once implemented.
    }

    public function boot(): void
    {
        $migrationsPath = __DIR__.'/Database/Migrations';
        if (is_dir($migrationsPath)) {
            $this->loadMigrationsFrom($migrationsPath);
        }

        $routesPath = __DIR__.'/Routes/api.php';
        if (file_exists($routesPath)) {
            Route::prefix('api/v1')
                ->middleware('api')
                ->group($routesPath);
        }
    }
}
