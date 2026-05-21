<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DocumentResource;
use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index(Request $request)
    {
        $query = Document::with('uploader')->latest();
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', "%{$request->search}%")
                  ->orWhere('category', 'like', "%{$request->search}%");
            });
        }
        if ($request->category) $query->where('category', $request->category);

        return DocumentResource::collection($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'title'       => 'required|string|max:255',
            'category'    => 'required|string|max:100',
            'file'        => 'required|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'description' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $path = $file->store('documents', 'public');

        $document = Document::create([
            'title'       => $request->title,
            'category'    => $request->category,
            'file_path'   => $path,
            'file_type'   => $file->getClientOriginalExtension(),
            'description' => $request->description,
            'uploaded_by' => $request->user()->id,
        ]);

        return new DocumentResource($document->load('uploader'));
    }

    public function show(Document $document)
    {
        return new DocumentResource($document->load('uploader'));
    }

    public function destroy(Document $document)
    {
        Storage::disk('public')->delete($document->file_path);
        $document->delete();
        return response()->json(['message' => 'Document deleted successfully']);
    }
}