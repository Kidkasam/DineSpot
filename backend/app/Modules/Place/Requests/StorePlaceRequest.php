<?php

namespace App\Modules\Place\Requests;

use App\Modules\Place\Models\Place;
use Illuminate\Foundation\Http\FormRequest;

class StorePlaceRequest extends FormRequest
{
    public const PHONE_REGEX = '/^\+?[0-9\s\-()]{6,32}$/';

    /**
     * Only owners and admins may list a venue (checked before validation).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('create', Place::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:32', 'regex:'.self::PHONE_REGEX],
            'website' => ['nullable', 'url:http,https', 'max:255'],
        ];
    }
}
