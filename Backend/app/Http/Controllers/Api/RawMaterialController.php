<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RawMaterialResource;
use App\Models\RawMaterial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class RawMaterialController extends Controller
{
    public function index(Request $request)
    {
        $query = RawMaterial::query();
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('code', 'like', "%{$request->search}%");
            });
        }
        return RawMaterialResource::collection($query->latest()->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'               => 'required|string|max:255',
            'code'               => 'required|string|unique:raw_materials,code',
            'description'        => 'nullable|string',
            'rent_rate_per_day'  => 'required|numeric|min:0',
            'rent_rate_per_week' => 'required|numeric|min:0',
            'image'              => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('items', 'public');
        }

        return new RawMaterialResource(RawMaterial::create($data));
    }

    public function show(RawMaterial $rawMaterial)
    {
        return new RawMaterialResource($rawMaterial);
    }

    public function update(Request $request, RawMaterial $rawMaterial)
    {
        $data = $request->validate([
            'name'               => 'required|string|max:255',
            'code'               => 'required|string|unique:raw_materials,code,' . $rawMaterial->id,
            'description'        => 'nullable|string',
            'rent_rate_per_day'  => 'required|numeric|min:0',
            'rent_rate_per_week' => 'required|numeric|min:0',
            'image'              => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            if ($rawMaterial->image) Storage::disk('public')->delete($rawMaterial->image);
            $data['image'] = $request->file('image')->store('items', 'public');
        }

        $rawMaterial->update($data);
        return new RawMaterialResource($rawMaterial->fresh());
    }

    public function destroy(RawMaterial $rawMaterial)
    {
        if ($rawMaterial->image) Storage::disk('public')->delete($rawMaterial->image);
        $rawMaterial->delete();
        return response()->json(['message' => 'Item deleted successfully']);
    }
}