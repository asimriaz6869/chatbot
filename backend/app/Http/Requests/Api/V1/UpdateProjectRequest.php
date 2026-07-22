<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:120'],
            'platform' => ['sometimes', 'string', 'max:80'],
            'platform_type' => ['sometimes', 'string', 'max:120'],
            'environment' => ['sometimes', 'string', 'in:Live,Dev,Staging'],
            'auth_mode' => ['sometimes', 'string', 'in:Secure Mode,Testing Mode'],
            'webhook_url' => ['sometimes', 'nullable', 'string', 'max:500'],
            'allowed_origins' => ['sometimes', 'array'],
            'allowed_origins.*' => ['string', 'max:255'],
            'modules' => ['sometimes', 'array'],
            'modules.*' => ['string', 'max:80'],
            'archived' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'string', 'in:active,inactive,suspended'],
        ];
    }
}
