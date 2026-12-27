<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bloqueos', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('bloqueado_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            $table->primary(['user_id', 'bloqueado_id']);
        });

        Schema::create('denuncias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('denunciante_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('denunciado_id')->constrained('users')->cascadeOnDelete();
            $table->string('tipo', 20);
            // Sin clave ajena: el contenido puede borrarse antes de revisarla.
            $table->unsignedBigInteger('elemento_id');
            $table->string('motivo', 20);
            $table->string('detalle', 500)->nullable();
            // Copia de lo denunciado, por si su autor lo edita o lo borra.
            $table->text('extracto')->nullable();
            $table->string('resolucion', 20)->nullable();
            $table->foreignId('resuelta_por')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resuelta_en')->nullable()->index();
            $table->timestamps();

            $table->index(['tipo', 'elemento_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('denuncias');
        Schema::dropIfExists('bloqueos');
    }
};
