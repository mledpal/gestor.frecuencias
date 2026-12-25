<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Historial de escuchas: cada vez que se oye un contacto. La fecha y la
     * hora del contacto siguen siendo las de su ficha.
     */
    public function up(): void
    {
        Schema::create('escucha', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('contacto_id');
            $table->foreign('contacto_id', 'fk_escucha_contacto')->references('id')->on('contacto')->cascadeOnDelete()->cascadeOnUpdate();

            $table->dateTime('oida_en')->comment('En UTC');
            $table->unsignedTinyInteger('calidad')->nullable();
            $table->text('notas')->nullable();
            $table->string('gps', 100)->nullable();
            $table->string('origen', 20)->default('manual');
            $table->timestamps();

            $table->index(['contacto_id', 'oida_en'], 'idx_escucha_contacto_oida');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('escucha');
    }
};
