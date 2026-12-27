<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cuándo se avisó por correo a un usuario inactivo. Vuelve a null al
     * usar de nuevo la cuenta.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('aviso_inactividad_en')->nullable();
        });

        // Hasta ahora `ultima_conexion` solo guardaba el inicio de sesión. El
        // último uso de los accesos de la app corrige a quien no volvió a entrar.
        $usos = DB::table('personal_access_tokens')
            ->where('tokenable_type', 'App\\Models\\User')
            ->whereNotNull('last_used_at')
            ->groupBy('tokenable_id')
            ->selectRaw('tokenable_id, MAX(last_used_at) as uso');

        DB::table('users')
            ->joinSub($usos, 'usos', 'usos.tokenable_id', '=', 'users.id')
            ->whereColumn('usos.uso', '>', 'users.ultima_conexion')
            ->update(['users.ultima_conexion' => DB::raw('usos.uso')]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('aviso_inactividad_en');
        });
    }
};
