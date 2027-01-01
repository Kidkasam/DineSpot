<?php

namespace App\Modules\Discovery\Requests;

use App\Modules\Discovery\DTOs\SearchFilterDTO;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates search query parameters and enforces HTTP 422 on invalid coordinates
 * or page sizes exceeding per_page <= 50.
 */
class SearchPlacesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $updates = [];

        if ($this->has('amenities') && is_string($this->input('amenities'))) {
            $updates['amenities'] = array_values(
                array_filter(array_map('trim', explode(',', $this->input('amenities'))))
            );
        }

        // Query strings send "true"/"false", which Laravel's `boolean` rule rejects unless normalized.
        foreach (['open_now', 'has_photo'] as $flag) {
            if ($this->has($flag) && is_string($this->input($flag))) {
                $parsed = filter_var($this->input($flag), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
                if ($parsed !== null) {
                    $updates[$flag] = $parsed;
                }
            }
        }

        foreach (['min_price', 'max_price'] as $priceField) {
            if ($this->has($priceField) && $this->input($priceField) === '') {
                $updates[$priceField] = null;
            }
        }

        if ($updates !== []) {
            $this->merge($updates);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'lat' => ['nullable', 'required_with:lng', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'required_with:lat', 'numeric', 'between:-180,180'],
            'radius_km' => ['nullable', 'numeric', 'min:0.1', 'max:'.SearchFilterDTO::MAX_RADIUS_KM],
            'q' => ['nullable', 'string', 'max:120'],
            'category' => ['nullable', 'string', 'max:120', 'regex:/^[A-Za-z0-9\-]+$/'],
            'amenities' => ['nullable', 'array', 'max:15'],
            'amenities.*' => ['string', 'max:120', 'regex:/^[A-Za-z0-9\-]+$/'],
            'open_now' => ['nullable', 'boolean'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => [
                'nullable',
                'numeric',
                'min:0',
                Rule::when(
                    fn ($input) => isset($input->min_price) && is_numeric($input->min_price),
                    ['gte:min_price']
                ),
            ],
            'has_photo' => ['nullable', 'boolean'],
            'sort' => ['nullable', Rule::in(SearchFilterDTO::ALLOWED_SORTS)],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:'.SearchFilterDTO::MAX_PER_PAGE],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function toDTO(): SearchFilterDTO
    {
        return SearchFilterDTO::fromArray($this->validated());
    }
}
