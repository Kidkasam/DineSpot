<?php

/*
|--------------------------------------------------------------------------
| Cloudinary media storage
|--------------------------------------------------------------------------
| Merged under the `cloudinary` config key by PlaceServiceProvider.
| Credentials come from the environment only; never commit real values.
*/

return [
    'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
    'api_key' => env('CLOUDINARY_API_KEY'),
    'api_secret' => env('CLOUDINARY_API_SECRET'),
    'folder' => env('CLOUDINARY_UPLOAD_FOLDER', 'dinespot/places'),
    'timeout' => (int) env('CLOUDINARY_TIMEOUT', 20),
];
