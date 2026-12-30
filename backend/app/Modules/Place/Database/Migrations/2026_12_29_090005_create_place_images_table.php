<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Venue photos. Files live on Cloudinary; only the delivery URL is stored.
     */
    public function up(): void
    {
        Schema::create('place_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('place_id')
                ->constrained('places')
                ->cascadeOnDelete();
            $table->text('image_url');
            $table->boolean('is_cover')->default(false);
            $table->unsignedInteger('display_order')->default(0);
            $table->timestamps();

            $table->index(['place_id', 'display_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('place_images');
    }
};
