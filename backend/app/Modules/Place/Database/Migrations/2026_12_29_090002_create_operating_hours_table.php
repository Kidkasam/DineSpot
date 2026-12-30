<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * One row per venue per weekday (BCNF key: place_id + day_of_week).
     *
     * day_of_week convention: 0 = Sunday, 1 = Monday ... 6 = Saturday
     * (same as Carbon::dayOfWeek and JavaScript Date#getDay()).
     * opens_at > closes_at means an overnight shift (e.g. 18:00-02:00);
     * opens_at = closes_at means open 24 hours that day.
     */
    public function up(): void
    {
        Schema::create('operating_hours', function (Blueprint $table) {
            $table->id();
            $table->foreignId('place_id')
                ->constrained('places')
                ->cascadeOnDelete();
            $table->unsignedSmallInteger('day_of_week');
            $table->time('opens_at')->nullable();
            $table->time('closes_at')->nullable();
            $table->boolean('is_closed')->default(false);
            $table->timestamps();

            $table->unique(['place_id', 'day_of_week']);
        });

        DB::statement(
            'ALTER TABLE operating_hours ADD CONSTRAINT operating_hours_day_of_week_check CHECK (day_of_week BETWEEN 0 AND 6)'
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('operating_hours');
    }
};
