<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Many-to-many pivot linking dining places to categories (BCNF).
     * Requires the Place module's `places` migration to run with an earlier timestamp.
     */
    public function up(): void
    {
        Schema::create('category_place', function (Blueprint $table) {
            $table->foreignId('category_id')
                ->constrained('categories')
                ->cascadeOnDelete();
            $table->foreignId('place_id')
                ->constrained('places')
                ->cascadeOnDelete();

            $table->primary(['category_id', 'place_id']);
            $table->index('place_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_place');
    }
};
