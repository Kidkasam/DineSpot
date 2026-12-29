<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Menu sections (e.g. Breakfast, Drinks) belong directly to a place.
     */
    public function up(): void
    {
        Schema::create('menu_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('place_id')
                ->constrained('places')
                ->cascadeOnDelete();
            $table->string('name', 100);
            $table->unsignedInteger('display_order')->default(0);
            $table->timestamps();

            $table->index(['place_id', 'display_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_sections');
    }
};
