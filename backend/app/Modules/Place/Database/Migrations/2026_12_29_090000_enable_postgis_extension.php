<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Enable PostGIS before any table that stores GEOGRAPHY(POINT, 4326) is created.
     */
    public function up(): void
    {
        DB::statement('CREATE EXTENSION IF NOT EXISTS postgis');
    }

    /**
     * Intentionally left in place on rollback: other extensions (postgis_topology,
     * postgis_tiger_geocoder in the postgis/postgis image) and objects outside
     * this module may depend on PostGIS, and managed hosts often preinstall it.
     */
    public function down(): void
    {
        //
    }
};
