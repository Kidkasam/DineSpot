<?php

namespace App\Modules\Place\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * Full weekly schedule: exactly one entry per weekday, 0 = Sunday ... 6 = Saturday.
 * Times are local Addis Ababa "HH:MM". closes_at earlier than opens_at means the
 * shift ends after midnight; equal times mean open 24 hours.
 */
class UpdateHoursRequest extends FormRequest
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
            'hours' => ['required', 'array', 'size:7'],
            'hours.*' => ['required', 'array'],
            'hours.*.day_of_week' => ['required', 'integer', 'between:0,6', 'distinct'],
            'hours.*.is_closed' => ['required', 'boolean'],
            'hours.*.opens_at' => ['nullable', 'date_format:H:i'],
            'hours.*.closes_at' => ['nullable', 'date_format:H:i'],
        ];
    }

    /**
     * Open days need both times; closed days may omit them.
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                foreach ((array) $this->input('hours', []) as $index => $day) {
                    if (! is_array($day) || filter_var($day['is_closed'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
                        continue;
                    }

                    foreach (['opens_at', 'closes_at'] as $field) {
                        if (blank($day[$field] ?? null)) {
                            $validator->errors()->add(
                                "hours.$index.$field",
                                'Opening and closing times are required unless the day is marked closed.'
                            );
                        }
                    }
                }
            },
        ];
    }

    /**
     * @return list<array{day_of_week: int, is_closed: bool, opens_at: string|null, closes_at: string|null}>
     */
    public function days(): array
    {
        return array_map(fn (array $day) => [
            'day_of_week' => (int) $day['day_of_week'],
            'is_closed' => filter_var($day['is_closed'], FILTER_VALIDATE_BOOLEAN),
            'opens_at' => $day['opens_at'] ?? null,
            'closes_at' => $day['closes_at'] ?? null,
        ], array_values($this->validated('hours')));
    }
}
