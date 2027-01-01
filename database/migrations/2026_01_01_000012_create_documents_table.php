<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('period_id')->constrained('periods')->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('categories')->cascadeOnUpdate()->nullOnDelete();
            $table->foreignId('uploader_id')->constrained('users')->cascadeOnUpdate()->restrictOnDelete();
            $table->enum('jenis_dokumen', ['LPJ', 'Proposal', 'Notulensi', 'Arsip Lama', 'Lainnya']);
            $table->string('judul');
            $table->string('nomor_asli')->nullable();
            $table->enum('klasifikasi', ['umum', 'unit', 'keuangan', 'terbatas'])->default('umum');
            $table->string('path');
            $table->string('hash');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
