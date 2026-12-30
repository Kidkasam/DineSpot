<?php

namespace App\Support\Storage;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * Raised when an image cannot be stored on Cloudinary (missing configuration,
 * network failure or a rejected upload). Renders as HTTP 502 so clients can
 * tell a storage outage apart from a validation error (422).
 */
class ImageUploadException extends RuntimeException
{
    public function render(): JsonResponse
    {
        return response()->json([
            'message' => 'Image storage is unavailable right now. Please try again later.',
        ], 502);
    }
}
