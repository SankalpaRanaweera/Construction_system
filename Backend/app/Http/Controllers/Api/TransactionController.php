<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobCard;
use App\Models\Rental;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $type      = $request->type;
        $status    = $request->status;
        $startDate = $request->start_date;
        $endDate   = $request->end_date;
        $search    = $request->search;

        $results = collect();

        if (!$type || $type === 'Sale') {
            $q = JobCard::with('customer')->latest();
            if ($status)    $q->where('status', $status);
            if ($startDate) $q->whereDate('created_at', '>=', $startDate);
            if ($endDate)   $q->whereDate('created_at', '<=', $endDate);
            if ($search) {
                $q->where(function ($qq) use ($search) {
                    $qq->where('card_number', 'like', "%$search%")
                       ->orWhereHas('customer', fn($q2) => $q2->where('name', 'like', "%$search%"));
                });
            }
            $results = $results->concat($q->get()->map(fn($jc) => [
                'number'   => $jc->card_number,
                'type'     => 'Sale',
                'customer' => $jc->customer?->name,
                'amount'   => $jc->total_cost,
                'status'   => $jc->status,
                'date'     => $jc->created_at->format('Y-m-d'),
            ]));
        }

        if (!$type || $type === 'Rental') {
            $q = Rental::with('customer')->latest();
            if ($status)    $q->where('status', $status);
            if ($startDate) $q->whereDate('created_at', '>=', $startDate);
            if ($endDate)   $q->whereDate('created_at', '<=', $endDate);
            if ($search) {
                $q->where(function ($qq) use ($search) {
                    $qq->where('rental_number', 'like', "%$search%")
                       ->orWhereHas('customer', fn($q2) => $q2->where('name', 'like', "%$search%"));
                });
            }
            $results = $results->concat($q->get()->map(fn($r) => [
                'number'   => $r->rental_number,
                'type'     => 'Rental',
                'customer' => $r->customer?->name,
                'amount'   => $r->total_rent,
                'status'   => $r->status,
                'date'     => $r->created_at->format('Y-m-d'),
            ]));
        }

        return response()->json($results->sortByDesc('date')->values());
    }
}