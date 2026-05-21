<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RawMaterialResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id'                  => $this->id,
            'name'                => $this->name,
            'code'                => $this->code,
            'description'         => $this->description,
            'rent_rate_per_day'   => $this->rent_rate_per_day,
            'rent_rate_per_week'  => $this->rent_rate_per_week,
            'image'               => $this->image ? asset('storage/' . $this->image) : null,
            'created_at'          => $this->created_at->format('Y-m-d'),
        ];
    }
}