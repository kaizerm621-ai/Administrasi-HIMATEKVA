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
        Schema::create('letters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->nullable()->constrained('letter_requests')->cascadeOnUpdate()->nullOnDelete();
            $table->foreignId('period_id')->constrained('periods')->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('creator_id')->constrained('users')->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('sequence_id')->nullable()->constrained('number_sequences')->cascadeOnUpdate()->nullOnDelete();
            $table->integer('urutan')->nullable();
            $table->string('nomor')->nullable()->unique();
            $table->string('nama_kegiatan');
            $table->string('perihal');
            $table->string('penerima');
            $table->string('lampiran')->nullable();
            $table->string('tembusan')->nullable();
            $table->date('tanggal');
            $table->enum('klasifikasi', ['umum', 'unit', 'keuangan', 'terbatas'])->default('umum');
            $table->enum('lingkup', ['himpunan', 'kepanitiaan']);
            $table->enum('status', ['Draf', 'Diajukan', 'Perlu Revisi', 'Bernomor', 'Diarsipkan', 'Dibatalkan'])->default('Draf');
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['sequence_id', 'urutan']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('letters');
    }
};
