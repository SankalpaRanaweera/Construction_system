<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class RawMaterial extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'description',
        'rent_rate_per_day',
        'rent_rate_per_week',
        'image',
    ];

    protected $casts = [
        'rent_rate_per_day' => 'float',
        'rent_rate_per_week' => 'float',
    ];
}