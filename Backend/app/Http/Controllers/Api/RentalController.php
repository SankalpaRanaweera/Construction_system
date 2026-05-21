<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RentalResource;
use App\Models\ManufacturingItem;
use App\Models\RawMaterial;
use App\Models\Rental;
use App\Models\RentalItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RentalController extends Controller
{
    public function index(Request $request)
    {
        // Auto-mark overdue
        Rental::where('status', 'Active')
              ->where('end_date', '<', now()->toDateString())
              ->update(['status' => 'Overdue']);

        $query = Rental::with(['customer', 'items'])->latest();

        if ($request->status)      $query->where('status', $request->status);
        if ($request->customer_id) $query->where('customer_id', $request->customer_id);
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('rental_number', 'like', "%{$request->search}%")
                  ->orWhereHas('customer', fn($q2) => $q2->where('name', 'like', "%{$request->search}%"));
            });
        }

        return RentalResource::collection($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'customer_id'        => 'required|exists:customers,id',
            'start_date'         => 'required|date',
            'end_date'           => 'required|date|after_or_equal:start_date',
            'estimated_hours'    => 'nullable|integer|min:1',
            'notes'              => 'nullable|string',
            'items'              => 'required|array|min:1',
            'items.*.item_type'  => 'required|in:manufacturing,raw',
            'items.*.item_id'    => 'required|integer',
            'items.*.quantity'   => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($request) {
            $totalRent = 0;
            $days      = max(1, now()->parse($request->start_date)->diffInDays($request->end_date));
            $itemsData = [];

            foreach ($request->items as $item) {
                if ($item['item_type'] === 'manufacturing') {
                    $model     = ManufacturingItem::findOrFail($item['item_id']);
                    $rate      = $model->hourly_rent_rate;
                    $hours     = $request->estimated_hours ?? ($days * 8);
                    $subtotal  = $rate * $hours * $item['quantity'];
                } else {
                    $model     = RawMaterial::findOrFail($item['item_id']);
                    $rate      = $model->rent_rate_per_day;
                    $subtotal  = $rate * $days * $item['quantity'];
                }

                $totalRent  += $subtotal;
                $itemsData[] = [
                    'item_type' => $item['item_type'],
                    'item_id'   => $item['item_id'],
                    'quantity'  => $item['quantity'],
                    'rate'      => $rate,
                    'subtotal'  => $subtotal,
                ];
            }

            $rental = Rental::create([
                'customer_id'     => $request->customer_id,
                'start_date'      => $request->start_date,
                'end_date'        => $request->end_date,
                'estimated_hours' => $request->estimated_hours,
                'total_rent'      => $totalRent,
                'status'          => 'Active',
                'notes'           => $request->notes,
                'created_by'      => $request->user()->id,
            ]);

            foreach ($itemsData as $itemData) {
                $rental->items()->create($itemData);
            }

            return new RentalResource($rental->load(['customer', 'items']));
        });
    }

    public function show(Rental $rental)
    {
        return new RentalResource($rental->load(['customer', 'items']));
    }

    public function updateStatus(Request $request, Rental $rental)
    {
        $request->validate([
            'status'       => 'required|in:Active,Completed,Overdue',
            'actual_hours' => 'nullable|array',
        ]);

        DB::transaction(function () use ($request, $rental) {
            if ($request->status === 'Completed' && $request->actual_hours) {
                foreach ($request->actual_hours as $rentalItemId => $hours) {
                    $rentalItem = RentalItem::find($rentalItemId);
                    if ($rentalItem && $rentalItem->item_type === 'manufacturing' && $hours > 0) {
                        $rentalItem->update(['actual_hours_used' => $hours]);
                        $mfgItem = ManufacturingItem::find($rentalItem->item_id);
                        if ($mfgItem) {
                            $mfgItem->increment('current_used_hours', intval($hours) * $rentalItem->quantity);
                        }
                    }
                }
            }
            $rental->update(['status' => $request->status]);
        });

        return new RentalResource($rental->load(['customer', 'items']));
    }

    public function destroy(Rental $rental)
    {
        $rental->delete();
        return response()->json(['message' => 'Rental deleted successfully']);
    }
}