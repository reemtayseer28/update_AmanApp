<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('awareness', function (Blueprint $table) {
            $table->string('audience')->default('all')->after('is_active');
        });
    }

    public function down(): void
    {
        Schema::table('awareness', function (Blueprint $table) {
            $table->dropColumn('audience');
        });
    }
};