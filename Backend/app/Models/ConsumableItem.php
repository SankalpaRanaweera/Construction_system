<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ConsumableItem extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'description',
        'unit_price',
        'current_stock',
        'low_stock_threshold',
        'image',
    ];

    protected $casts = [
        'unit_price' => 'float',
        'current_stock' => 'integer',
        'low_stock_threshold' => 'integer',
    ];

    public function isLowStock(): bool
    {
        return $this->current_stock <= $this->low_stock_threshold;
    }

    public function jobCardItems()
    {
        return $this->hasMany(JobCardItem::class);
    }

    public function stockHistories()
    {
        return $this->hasMany(StockHistory::class);
    }
}