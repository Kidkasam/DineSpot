<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Menu items reference menu_section_id only. Storing place_id here as well
     * would add a transitive dependency (item -> section -> place) and break BCNF.
     */
    public function up(): void
    {
        Schema::create('menu_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('menu_section_id')
                ->constrained('menu_sections')
                ->cascadeOnDelete();
            $table->string('name', 150);
            $table->decimal('price', 8, 2);
            $table->text('description')->nullable();
            $table->text('image_url')->nullable();
            $table->boolean('is_available')->default(true);
            $table->timestamps();

            $table->index('menu_section_id');
        });

        DB::statement(
            'ALTER TABLE menu_items ADD CONSTRAINT menu_items_price_non_negative_check CHECK (price >= 0)'
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_items');
    }
};
