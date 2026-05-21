<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Customer extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'phone',
        'email',
        'address',
        'company_name',
        'notes',
    ];

    public function jobCards()
    {
        return $this->hasMany(JobCard::class);
    }

    public function rentals()
    {
        return $this->hasMany(Rental::class);
    }
}