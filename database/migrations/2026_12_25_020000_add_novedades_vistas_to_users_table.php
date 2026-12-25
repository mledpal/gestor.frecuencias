<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Última versión de las novedades (config/novedades.php) que el usuario
     * ha cerrado en la web.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('novedades_vistas', 20)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('novedades_vistas');
        });
    }
};
