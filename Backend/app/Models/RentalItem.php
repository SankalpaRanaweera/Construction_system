<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RentalItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'rental_id',
        'item_type',
        'item_id',
        'quantity',
        'rate',
        'subtotal',
        'actual_hours_used',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'rate' => 'float',
        'subtotal' => 'float',
        'actual_hours_used' => 'integer',
    ];

    public function rental()
    {
        return $this->belongsTo(Rental::class);
    }

    public function item()
    {
        if ($this->item_type === 'manufacturing') {
            return $this->belongsTo(ManufacturingItem::class, 'item_id');
        }
        return $this->belongsTo(RawMaterial::class, 'item_id');
    }
}