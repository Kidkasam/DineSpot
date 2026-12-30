<?php

namespace App\Modules\Discovery;

use App\Modules\Discovery\Contracts\DiscoveryQueryInterface;
use App\Modules\Discovery\Models\PlaceBookmark;
use App\Modules\Discovery\Policies\BookmarkPolicy;
use App\Modules\Discovery\Services\DiscoveryQueryService;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class DiscoveryServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(DiscoveryQueryInterface::class, DiscoveryQueryService::class);
    }

    public function boot(): void
    {
        Gate::policy(PlaceBookmark::class, BookmarkPolicy::class);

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
