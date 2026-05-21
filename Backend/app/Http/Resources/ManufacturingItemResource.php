<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ManufacturingItemResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id'                    => $this->id,
            'name'                  => $this->name,
            'code'                  => $this->code,
            'description'           => $this->description,
            'hourly_rent_rate'      => $this->hourly_rent_rate,
            'max_lifetime_hours'    => $this->max_lifetime_hours,
            'current_used_hours'    => $this->current_used_hours,
            'remaining_life_percent'=> $this->remaining_life_percent,
            'life_status'           => $this->life_status,
            'image'                 => $this->image ? asset('storage/' . $this->image) : null,
            'created_at'            => $this->created_at->format('Y-m-d'),
        ];
    }
}