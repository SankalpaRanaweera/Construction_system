<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConsumableItemResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id'                  => $this->id,
            'name'                => $this->name,
            'code'                => $this->code,
            'description'         => $this->description,
            'unit_price'          => $this->unit_price,
            'current_stock'       => $this->current_stock,
            'low_stock_threshold' => $this->low_stock_threshold,
            'is_low_stock'        => $this->isLowStock(),
            'image'               => $this->image ? asset('storage/' . $this->image) : null,
            'created_at'          => $this->created_at->format('Y-m-d'),
        ];
    }
}