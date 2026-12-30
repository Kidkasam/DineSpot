<?php

namespace App\Modules\Place\Requests;

use App\Support\Storage\CloudinaryStorageService;
use Illuminate\Foundation\Http\FormRequest;

class UploadPlaceImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('place')) ?? false;
    }

    /**
     * JPEG, PNG or WebP only (checked by extension and by real content type), max 5 MB.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'image' => [
                'required',
                'file',
                'image',
                'mimes:'.implode(',', CloudinaryStorageService::ALLOWED_EXTENSIONS),
                'mimetypes:'.implode(',', CloudinaryStorageService::ALLOWED_MIME_TYPES),
                'max:'.CloudinaryStorageService::MAX_FILE_KILOBYTES,
            ],
            'is_cover' => ['sometimes', 'boolean'],
            'display_order' => ['nullable', 'integer', 'min:0', 'max:10000'],
        ];
    }
}
