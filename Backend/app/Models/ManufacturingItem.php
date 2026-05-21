<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ManufacturingItem extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'description',
        'hourly_rent_rate',
        'max_lifetime_hours',
        'current_used_hours',
        'image',
    ];

    protected $appends = ['remaining_life_percent', 'life_status'];

    protected $casts = [
        'hourly_rent_rate' => 'float',
        'max_lifetime_hours' => 'integer',
        'current_used_hours' => 'integer',
    ];

    public function getRemainingLifePercentAttribute(): float
    {
        if ($this->max_lifetime_hours == 0) return 0;
        $remaining = $this->max_lifetime_hours - $this->current_used_hours;
        return max(0, round(($remaining / $this->max_lifetime_hours) * 100, 1));
    }

    public function getLifeStatusAttribute(): string
    {
        $pct = $this->remaining_life_percent;
        if ($pct > 70) return 'good';
        if ($pct >= 30) return 'warning';
        return 'critical';
    }
}