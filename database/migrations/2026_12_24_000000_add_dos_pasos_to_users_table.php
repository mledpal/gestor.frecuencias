<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Secreto y códigos se guardan cifrados con APP_KEY.
            $table->text('dos_pasos_secreto')->nullable();
            $table->text('dos_pasos_codigos')->nullable();
            $table->timestamp('dos_pasos_activado_en')->nullable();
            // Último intervalo TOTP aceptado: impide reutilizar un código.
            $table->unsignedBigInteger('dos_pasos_ultimo_paso')->default(0);
            // Los fallos se cuentan aquí y no en caché, para que vaciarla no los reinicie.
            $table->unsignedTinyInteger('dos_pasos_fallos')->default(0);
            $table->timestamp('dos_pasos_bloqueado_hasta')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'dos_pasos_secreto',
                'dos_pasos_codigos',
                'dos_pasos_activado_en',
                'dos_pasos_ultimo_paso',
                'dos_pasos_fallos',
                'dos_pasos_bloqueado_hasta',
            ]);
        });
    }
};
