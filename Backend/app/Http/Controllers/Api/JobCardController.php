<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobCardResource;
use App\Models\ConsumableItem;
use App\Models\JobCard;
use App\Models\StockHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class JobCardController extends Controller
{
    public function index(Request $request)
    {
        $query = JobCard::with(['customer', 'items.consumableItem'])->latest();

        if ($request->status)      $query->where('status', $request->status);
        if ($request->customer_id) $query->where('customer_id', $request->customer_id);
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('card_number', 'like', "%{$request->search}%")
                  ->orWhereHas('customer', fn($q2) => $q2->where('name', 'like', "%{$request->search}%"));
            });
        }

        return JobCardResource::collection($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'customer_id'                      => 'required|exists:customers,id',
            'notes'                            => 'nullable|string',
            'items'                            => 'required|array|min:1',
            'items.*.consumable_item_id'       => 'required|exists:consumable_items,id',
            'items.*.quantity'                 => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($request) {
            $totalCost = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                $consumable = ConsumableItem::findOrFail($item['consumable_item_id']);

                if ($consumable->current_stock < $item['quantity']) {
                    abort(422, "Insufficient stock for {$consumable->name}. Available: {$consumable->current_stock}");
                }

                $subtotal   = $consumable->unit_price * $item['quantity'];
                $totalCost += $subtotal;

                $itemsData[] = [
                    'consumable_item_id' => $item['consumable_item_id'],
                    'quantity'           => $item['quantity'],
                    'unit_price'         => $consumable->unit_price,
                    'subtotal'           => $subtotal,
                ];
            }

            $jobCard = JobCard::create([
                'customer_id' => $request->customer_id,
                'total_cost'  => $totalCost,
                'status'      => 'Pending',
                'notes'       => $request->notes,
                'created_by'  => $request->user()->id,
            ]);

            foreach ($itemsData as $itemData) {
                $jobCard->items()->create($itemData);

                $consumable = ConsumableItem::find($itemData['consumable_item_id']);
                $oldStock   = $consumable->current_stock;
                $newStock   = $oldStock - $itemData['quantity'];

                $consumable->update(['current_stock' => $newStock]);

                StockHistory::create([
                    'consumable_item_id' => $consumable->id,
                    'change_amount'      => -$itemData['quantity'],
                    'stock_before'       => $oldStock,
                    'stock_after'        => $newStock,
                    'reason'             => 'Job Card ' . $jobCard->card_number,
                    'user_id'            => $request->user()->id,
                ]);
            }

            return new JobCardResource($jobCard->load(['customer', 'items.consumableItem']));
        });
    }

    public function show(JobCard $jobCard)
    {
        return new JobCardResource($jobCard->load(['customer', 'items.consumableItem']));
    }

    public function updateStatus(Request $request, JobCard $jobCard)
    {
        $request->validate([
            'status' => 'required|in:Pending,Delivered,Received',
        ]);

        $jobCard->update(['status' => $request->status]);
        return new JobCardResource($jobCard->load(['customer', 'items.consumableItem']));
    }

    public function destroy(JobCard $jobCard)
    {
        $jobCard->delete();
        return response()->json(['message' => 'Job card deleted successfully']);
    }
}