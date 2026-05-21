<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConsumableItemResource;
use App\Models\ConsumableItem;
use App\Models\StockHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ConsumableItemController extends Controller
{
    public function index(Request $request)
    {
        $query = ConsumableItem::query();

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('code', 'like', "%{$request->search}%");
            });
        }

        if ($request->low_stock) {
            $query->whereRaw('current_stock <= low_stock_threshold');
        }

        return ConsumableItemResource::collection($query->latest()->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'                => 'required|string|max:255',
            'code'                => 'required|string|unique:consumable_items,code',
            'description'         => 'nullable|string',
            'unit_price'          => 'required|numeric|min:0',
            'current_stock'       => 'required|integer|min:0',
            'low_stock_threshold' => 'required|integer|min:0',
            'image'               => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('items', 'public');
        }

        $item = ConsumableItem::create($data);
        return new ConsumableItemResource($item);
    }

    public function show(ConsumableItem $consumableItem)
    {
        return new ConsumableItemResource($consumableItem->load('stockHistories'));
    }

    public function update(Request $request, ConsumableItem $consumableItem)
    {
        $data = $request->validate([
            'name'                => 'required|string|max:255',
            'code'                => 'required|string|unique:consumable_items,code,' . $consumableItem->id,
            'description'         => 'nullable|string',
            'unit_price'          => 'required|numeric|min:0',
            'current_stock'       => 'required|integer|min:0',
            'low_stock_threshold' => 'required|integer|min:0',
            'image'               => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            if ($consumableItem->image) Storage::disk('public')->delete($consumableItem->image);
            $data['image'] = $request->file('image')->store('items', 'public');
        }

        $oldStock = $consumableItem->current_stock;
        $consumableItem->update($data);

        if (isset($data['current_stock']) && $oldStock != $data['current_stock']) {
            StockHistory::create([
                'consumable_item_id' => $consumableItem->id,
                'change_amount'      => $data['current_stock'] - $oldStock,
                'stock_before'       => $oldStock,
                'stock_after'        => $data['current_stock'],
                'reason'             => 'Manual stock update',
                'user_id'            => $request->user()->id,
            ]);
        }

        return new ConsumableItemResource($consumableItem->fresh());
    }

    public function destroy(ConsumableItem $consumableItem)
    {
        if ($consumableItem->image) Storage::disk('public')->delete($consumableItem->image);
        $consumableItem->delete();
        return response()->json(['message' => 'Item deleted successfully']);
    }
}