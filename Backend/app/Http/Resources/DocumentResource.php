<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id'          => $this->id,
            'title'       => $this->title,
            'category'    => $this->category,
            'file_path'   => asset('storage/' . $this->file_path),
            'file_type'   => $this->file_type,
            'description' => $this->description,
            'uploaded_by' => $this->uploader?->name,
            'created_at'  => $this->created_at->format('Y-m-d'),
        ];
    }
}