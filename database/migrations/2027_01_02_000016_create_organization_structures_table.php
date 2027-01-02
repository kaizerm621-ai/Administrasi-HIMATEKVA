<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organization_structures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('period_id')->constrained('periods')->cascadeOnDelete();
            $table->enum('kategori', ['Pembina', 'BPH', 'Bidang', 'MPK']);
            $table->string('divisi')->nullable();
            $table->string('jabatan');
            $table->string('nama');
            $table->unsignedInteger('urutan')->default(1);
            $table->timestamps();

            $table->index(['period_id', 'kategori', 'urutan']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_structures');
    }
};
