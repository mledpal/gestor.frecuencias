<?php

namespace App\Http\Requests;

use App\Models\Escucha;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ValidarEscucha extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * La hora debe llevar zona (Z o ±hh:mm) para guardarla en UTC sin
     * ambigüedad. Se admiten unos minutos de adelanto del reloj del cliente.
     *
     * @return array<string, array<mixed>>
     */
    public function rules(): array
    {
        return [
            'oida_en' => [
                'sometimes',
                $this->route('escucha') ? 'required' : 'nullable',
                'bail',
                'string',
                'regex:/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/',
                'date',
                'after:1900-01-01',
                'before_or_equal:'.now()->addMinutes(5)->toIso8601String(),
            ],
            // Lo pone la app para poder reenviar sin duplicar; no se edita.
            'uuid' => $this->route('escucha') ? ['prohibited'] : ['sometimes', 'nullable', 'uuid'],
            // Al editar solo se puede confirmar: de «sdr» a «manual».
            'origen' => ['sometimes', Rule::in($this->route('escucha')
                ? [Escucha::ORIGEN_MANUAL]
                : [Escucha::ORIGEN_MANUAL, Escucha::ORIGEN_SDR])],
            'calidad' => ['sometimes', 'nullable', 'integer', 'between:0,5'],
            'notas' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'gps' => ['sometimes', 'nullable', 'string', 'max:100', 'regex:'.ValidarContacto::REGEX_GPS],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'oida_en.before_or_equal' => 'La escucha no puede ser futura',
            'oida_en.*' => 'Ingrese una fecha y hora válidas',
            'origen.*' => 'El origen de la escucha no es válido',
            'calidad.*' => 'La calidad debe estar entre 0 y 5',
            'notas.*' => 'Las notas no pueden superar los 2000 caracteres',
            'gps.*' => 'Ingrese unas coordenadas gps válidas (Google Maps)',
        ];
    }
}
