<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('rental_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rental_id')->constrained()->onDelete('cascade');
            $table->string('item_type'); // 'manufacturing' or 'raw'
            $table->unsignedBigInteger('item_id');
            $table->integer('quantity')->default(1);
            $table->decimal('rate', 10, 2);
            $table->decimal('subtotal', 12, 2);
            $table->integer('actual_hours_used')->nullable();
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('rental_items'); }
};