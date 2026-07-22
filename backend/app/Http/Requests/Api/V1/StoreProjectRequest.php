<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreProjectRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:120'],
            'platform' => ['required', 'string', 'max:80'],
            'environment' => ['required', 'string', 'in:Live,Dev,Staging'],
            'auth_mode' => ['required', 'string', 'in:Secure Mode,Testing Mode'],
            'modules' => ['required', 'array', 'min:1'],
            'modules.*' => ['string', 'max:80'],
        ];
    }
}
