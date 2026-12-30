<?php

namespace App\Modules\Place\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMenuItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('menuItem')) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // An item may move between sections of the same place only.
            'menu_section_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists('menu_sections', 'id')->where('place_id', $this->route('place')->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'min:1', 'max:150'],
            'price' => ['sometimes', 'required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'image_url' => ['sometimes', 'nullable', 'url:https', 'max:2048'],
            'is_available' => ['sometimes', 'boolean'],
        ];
    }
}
