<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * La app móvil reenvía las escuchas apuntadas sin conexión: el uuid que
     * les pone evita duplicarlas si se perdió la respuesta anterior.
     */
    public function up(): void
    {
        Schema::table('escucha', function (Blueprint $table) {
            $table->uuid('uuid')->nullable()->after('contacto_id');
            $table->unique(['contacto_id', 'uuid'], 'uq_escucha_contacto_uuid');
        });
    }

    public function down(): void
    {
        Schema::table('escucha', function (Blueprint $table) {
            $table->dropUnique('uq_escucha_contacto_uuid');
            $table->dropColumn('uuid');
        });
    }
};
