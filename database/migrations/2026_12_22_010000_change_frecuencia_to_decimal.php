<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Desde Laravel 11, float('frecuencia', 8, 4) crea un FLOAT simple, del que
 * MySQL solo devuelve 6 cifras: 145.7125 se leía como 145.712.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('frecuencia', function (Blueprint $table) {
            $table->decimal('frecuencia', 10, 4)->change();
        });
    }

    public function down(): void
    {
        Schema::table('frecuencia', function (Blueprint $table) {
            $table->float('frecuencia')->change();
        });
    }
};
