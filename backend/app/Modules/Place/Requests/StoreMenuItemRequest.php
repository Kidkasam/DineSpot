<?php

namespace App\Modules\Place\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMenuItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('place')) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // The section must belong to the place in the URL.
            'menu_section_id' => [
                'required',
                'integer',
                Rule::exists('menu_sections', 'id')->where('place_id', $this->route('place')->id),
            ],
            'name' => ['required', 'string', 'min:1', 'max:150'],
            'price' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
            'description' => ['nullable', 'string', 'max:1000'],
            'image_url' => ['nullable', 'url:https', 'max:2048'],
            'is_available' => ['sometimes', 'boolean'],
        ];
    }
}
