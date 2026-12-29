<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Create the places aggregate root.
     *
     * `location` duplicates latitude/longitude on purpose: the GiST index on the
     * geography column is what makes ST_DWithin and <-> k-NN fast. It is filled
     * with a bound ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography by the
     * Place actions and the OSM importer, never by string interpolation.
     *
     * Claim columns (claimed_by_id, verification_status, verification_doc_ref, ...)
     * are added by the separate add_claim_fields_to_places_table migration.
     */
    public function up(): void
    {
        Schema::create('places', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->string('name', 150);
            $table->string('slug', 180)->unique();
            $table->text('address')->nullable();
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->geography('location', subtype: 'point', srid: 4326)->nullable();
            $table->string('phone', 32)->nullable();
            $table->string('website', 255)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('is_verified')->default(false);
            $table->string('source_external_id', 64)->nullable()->unique();
            $table->timestamps();

            $table->spatialIndex('location');
            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('places');
    }
};
