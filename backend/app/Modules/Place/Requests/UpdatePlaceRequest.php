<?php

namespace App\Modules\Place\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePlaceRequest extends FormRequest
{
    /**
     * Owner of this place or admin; anyone else gets HTTP 403 before validation.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('place')) ?? false;
    }

    /**
     * Partial update: only sent fields change. Coordinates move together.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:150'],
            // No `sometimes` here: sending one coordinate must require the other.
            'latitude' => ['required_with:longitude', 'numeric', 'between:-90,90'],
            'longitude' => ['required_with:latitude', 'numeric', 'between:-180,180'],
            'address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:32', 'regex:'.StorePlaceRequest::PHONE_REGEX],
            'website' => ['sometimes', 'nullable', 'url:http,https', 'max:255'],
        ];
    }
}
