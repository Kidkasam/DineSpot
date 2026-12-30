<?php

namespace App\Modules\Place;

use App\Modules\Place\Contracts\PlaceQueryInterface;
use App\Modules\Place\Models\MenuItem;
use App\Modules\Place\Models\Place;
use App\Modules\Place\Policies\MenuItemPolicy;
use App\Modules\Place\Policies\PlacePolicy;
use App\Modules\Place\Services\PlaceQueryService;
use App\Support\Storage\CloudinaryStorageService;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class PlaceServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(PlaceQueryInterface::class, PlaceQueryService::class);

        $this->mergeConfigFrom(__DIR__.'/../../Support/Storage/config/cloudinary.php', 'cloudinary');

        $this->app->singleton(CloudinaryStorageService::class, fn (Application $app) => new CloudinaryStorageService(
            cloudName: $app['config']->get('cloudinary.cloud_name'),
            apiKey: $app['config']->get('cloudinary.api_key'),
            apiSecret: $app['config']->get('cloudinary.api_secret'),
            baseFolder: (string) $app['config']->get('cloudinary.folder', 'dinespot/places'),
            timeoutSeconds: (int) $app['config']->get('cloudinary.timeout', 20),
        ));
    }

    public function boot(): void
    {
        Gate::policy(Place::class, PlacePolicy::class);
        Gate::policy(MenuItem::class, MenuItemPolicy::class);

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
