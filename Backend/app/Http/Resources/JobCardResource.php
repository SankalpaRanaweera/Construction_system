<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JobCardResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id'          => $this->id,
            'card_number' => $this->card_number,
            'customer'    => new CustomerResource($this->whenLoaded('customer')),
            'items'       => $this->whenLoaded('items', fn() =>
                $this->items->map(fn($item) => [
                    'id'                 => $item->id,
                    'consumable_item_id' => $item->consumable_item_id,
                    'item_name'          => $item->consumableItem?->name,
                    'quantity'           => $item->quantity,
                    'unit_price'         => $item->unit_price,
                    'subtotal'           => $item->subtotal,
                ])
            ),
            'total_cost'  => $this->total_cost,
            'status'      => $this->status,
            'notes'       => $this->notes,
            'created_by'  => $this->creator?->name,
            'created_at'  => $this->created_at->format('Y-m-d H:i'),
        ];
    }
}