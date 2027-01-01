<?php

namespace App\Modules\Discovery\Database\Seeders;

use App\Modules\Discovery\Models\Amenity;
use App\Modules\Discovery\Models\Category;
use Illuminate\Database\Seeder;

/**
 * Idempotent seed data for Addis Ababa dining categories and amenities.
 * Safe to re-run without creating duplicate rows.
 */
class DiscoverySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Restaurants', 'slug' => 'restaurants', 'icon' => 'utensils', 'children' => [
                ['name' => 'Traditional Ethiopian', 'slug' => 'traditional-ethiopian', 'icon' => 'flame'],
                ['name' => 'Fast Food', 'slug' => 'fast-food', 'icon' => 'sandwich'],
                ['name' => 'Pizza & Pasta', 'slug' => 'pizza-pasta', 'icon' => 'pizza'],
                ['name' => 'Burgers & Grill', 'slug' => 'burgers-grill', 'icon' => 'beef'],
            ]],
            ['name' => 'Cafés', 'slug' => 'cafes', 'icon' => 'coffee', 'children' => []],
            ['name' => 'Bakeries & Pastry', 'slug' => 'bakeries', 'icon' => 'croissant', 'children' => []],
            ['name' => 'Juice & Smoothies', 'slug' => 'juice-bars', 'icon' => 'cup-soda', 'children' => []],
        ];

        foreach ($categories as $row) {
            $parent = Category::updateOrCreate(
                ['slug' => $row['slug']],
                [
                    'parent_id' => null,
                    'name' => $row['name'],
                    'icon' => $row['icon'],
                    'is_active' => true,
                ]
            );

            foreach ($row['children'] as $child) {
                Category::updateOrCreate(
                    ['slug' => $child['slug']],
                    [
                        'parent_id' => $parent->getKey(),
                        'name' => $child['name'],
                        'icon' => $child['icon'],
                        'is_active' => true,
                    ]
                );
            }
        }

        $amenities = [
            ['name' => 'Wi-Fi', 'slug' => 'wifi', 'icon' => 'wifi'],
            ['name' => 'Outdoor Seating', 'slug' => 'outdoor-seating', 'icon' => 'sun'],
            ['name' => 'Parking', 'slug' => 'parking', 'icon' => 'car'],
            ['name' => 'Card Payment', 'slug' => 'card-payment', 'icon' => 'credit-card'],
            ['name' => 'Takeaway', 'slug' => 'takeaway', 'icon' => 'shopping-bag'],
            ['name' => 'Vegetarian / Fasting Options', 'slug' => 'vegetarian-options', 'icon' => 'leaf'],
            ['name' => 'Late Night', 'slug' => 'late-night', 'icon' => 'moon'],
        ];

        foreach ($amenities as $amenity) {
            Amenity::updateOrCreate(
                ['slug' => $amenity['slug']],
                [
                    'name' => $amenity['name'],
                    'icon' => $amenity['icon'],
                ]
            );
        }
    }
}
