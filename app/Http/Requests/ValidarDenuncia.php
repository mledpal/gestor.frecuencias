<?php

namespace App\Http\Requests;

use App\Enums\MotivoDenuncia;
use App\Models\Denuncia;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ValidarDenuncia extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'tipo' => ['required', Rule::in(array_keys(Denuncia::TIPOS))],
            'elemento_id' => 'required|integer',
            'motivo' => ['required', Rule::enum(MotivoDenuncia::class)],
            'detalle' => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'motivo.required' => 'Elige un motivo',
            'detalle.max' => 'El detalle es demasiado largo (máximo 500 caracteres)',
        ];
    }
}
