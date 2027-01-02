<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('incoming_letters', function (Blueprint $table) {
            if (! Schema::hasColumn('incoming_letters', 'event_date')) {
                $table->date('event_date')->nullable()->index()->after('tanggal_terima');
            }
            if (! Schema::hasColumn('incoming_letters', 'event_time')) {
                $table->string('event_time', 10)->nullable()->after('event_date');
            }
            if (! Schema::hasColumn('incoming_letters', 'event_location')) {
                $table->string('event_location', 255)->nullable()->after('event_time');
            }
        });

        Schema::table('letters', function (Blueprint $table) {
            if (! Schema::hasColumn('letters', 'event_date')) {
                $table->date('event_date')->nullable()->index()->after('tanggal');
            }
            if (! Schema::hasColumn('letters', 'event_time')) {
                $table->string('event_time', 10)->nullable()->after('event_date');
            }
            if (! Schema::hasColumn('letters', 'event_location')) {
                $table->string('event_location', 255)->nullable()->after('event_time');
            }
        });
    }

    public function down(): void
    {
        Schema::table('incoming_letters', function (Blueprint $table) {
            if (Schema::hasColumn('incoming_letters', 'event_date')) {
                $table->dropIndex(['event_date']);
            }
            $columns = array_values(array_filter([
                Schema::hasColumn('incoming_letters', 'event_date') ? 'event_date' : null,
                Schema::hasColumn('incoming_letters', 'event_time') ? 'event_time' : null,
                Schema::hasColumn('incoming_letters', 'event_location') ? 'event_location' : null,
            ]));
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });

        Schema::table('letters', function (Blueprint $table) {
            if (Schema::hasColumn('letters', 'event_date')) {
                $table->dropIndex(['event_date']);
            }
            $columns = array_values(array_filter([
                Schema::hasColumn('letters', 'event_date') ? 'event_date' : null,
                Schema::hasColumn('letters', 'event_time') ? 'event_time' : null,
                Schema::hasColumn('letters', 'event_location') ? 'event_location' : null,
            ]));
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
