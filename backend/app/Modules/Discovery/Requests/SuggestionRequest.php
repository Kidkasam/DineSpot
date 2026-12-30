<?php

namespace App\Modules\Discovery\Requests;

use App\Modules\Discovery\DTOs\SuggestionQueryDTO;
use Illuminate\Foundation\Http\FormRequest;

class SuggestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'q' => ['required', 'string', 'min:1', 'max:100'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:'.SuggestionQueryDTO::MAX_LIMIT],
            'lat' => ['nullable', 'required_with:lng', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'required_with:lat', 'numeric', 'between:-180,180'],
        ];
    }

    public function toDTO(): SuggestionQueryDTO
    {
        return SuggestionQueryDTO::fromArray($this->validated());
    }
}
