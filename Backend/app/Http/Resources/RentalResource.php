<?php
namespace App\Http\Resources;
use App\Models\ManufacturingItem;
use App\Models\RawMaterial;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RentalResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id'             => $this->id,
            'rental_number'  => $this->rental_number,
            'customer'       => new CustomerResource($this->whenLoaded('customer')),
            'items'          => $this->whenLoaded('items', fn() =>
                $this->items->map(fn($item) => [
                    'id'                => $item->id,
                    'item_type'         => $item->item_type,
                    'item_id'           => $item->item_id,
                    'item_name'         => $item->item_type === 'manufacturing'
                        ? ManufacturingItem::find($item->item_id)?->name
                        : RawMaterial::find($item->item_id)?->name,
                    'quantity'          => $item->quantity,
                    'rate'              => $item->rate,
                    'subtotal'          => $item->subtotal,
                    'actual_hours_used' => $item->actual_hours_used,
                ])
            ),
            'start_date'     => $this->start_date->format('Y-m-d'),
            'end_date'       => $this->end_date->format('Y-m-d'),
            'estimated_hours'=> $this->estimated_hours,
            'total_rent'     => $this->total_rent,
            'status'         => $this->status,
            'notes'          => $this->notes,
            'created_by'     => $this->creator?->name,
            'created_at'     => $this->created_at->format('Y-m-d H:i'),
        ];
    }
}