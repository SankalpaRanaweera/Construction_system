<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ManufacturingItemResource;
use App\Models\ManufacturingItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ManufacturingItemController extends Controller
{
    public function index(Request $request)
    {
        $query = ManufacturingItem::query();

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('code', 'like', "%{$request->search}%");
            });
        }

        return ManufacturingItemResource::collection($query->latest()->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'                => 'required|string|max:255',
            'code'                => 'required|string|unique:manufacturing_items,code',
            'description'         => 'nullable|string',
            'hourly_rent_rate'    => 'required|numeric|min:0',
            'max_lifetime_hours'  => 'required|integer|min:1',
            'current_used_hours'  => 'required|integer|min:0',
            'image'               => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('items', 'public');
        }

        $item = ManufacturingItem::create($data);
        return new ManufacturingItemResource($item);
    }

    public function show(ManufacturingItem $manufacturingItem)
    {
        return new ManufacturingItemResource($manufacturingItem);
    }

    public function update(Request $request, ManufacturingItem $manufacturingItem)
    {
        $data = $request->validate([
            'name'                => 'required|string|max:255',
            'code'                => 'required|string|unique:manufacturing_items,code,' . $manufacturingItem->id,
            'description'         => 'nullable|string',
            'hourly_rent_rate'    => 'required|numeric|min:0',
            'max_lifetime_hours'  => 'required|integer|min:1',
            'current_used_hours'  => 'required|integer|min:0',
            'image'               => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            if ($manufacturingItem->image) Storage::disk('public')->delete($manufacturingItem->image);
            $data['image'] = $request->file('image')->store('items', 'public');
        }

        $manufacturingItem->update($data);
        return new ManufacturingItemResource($manufacturingItem->fresh());
    }

    public function destroy(ManufacturingItem $manufacturingItem)
    {
        if ($manufacturingItem->image) Storage::disk('public')->delete($manufacturingItem->image);
        $manufacturingItem->delete();
        return response()->json(['message' => 'Item deleted successfully']);
    }
}