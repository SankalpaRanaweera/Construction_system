<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StockHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'consumable_item_id',
        'change_amount',
        'stock_before',
        'stock_after',
        'reason',
        'user_id',
    ];

    public function consumableItem()
    {
        return $this->belongsTo(ConsumableItem::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}