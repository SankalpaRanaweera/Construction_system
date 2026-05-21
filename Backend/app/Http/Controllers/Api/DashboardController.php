<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ConsumableItem;
use App\Models\Customer;
use App\Models\JobCard;
use App\Models\Rental;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        Rental::where('status', 'Active')
              ->where('end_date', '<', now()->toDateString())
              ->update(['status' => 'Overdue']);

        $stats = [
            'total_customers'  => Customer::count(),
            'active_rentals'   => Rental::where('status', 'Active')->count(),
            'todays_sales'     => JobCard::whereDate('created_at', today())->sum('total_cost'),
            'low_stock_items'  => ConsumableItem::whereRaw('current_stock <= low_stock_threshold')->count(),
            'overdue_rentals'  => Rental::where('status', 'Overdue')->count(),
            'tools_in_use'     => (int) DB::table('rental_items')
                ->join('rentals', 'rentals.id', '=', 'rental_items.rental_id')
                ->where('rentals.status', 'Active')
                ->where('rental_items.item_type', 'manufacturing')
                ->sum('rental_items.quantity'),
        ];

        $monthlySales = JobCard::select(
                DB::raw('MONTH(created_at) as month'),
                DB::raw('YEAR(created_at) as year'),
                DB::raw('SUM(total_cost) as total')
            )
            ->where('created_at', '>=', now()->subMonths(6))
            ->groupBy('year', 'month')
            ->orderBy('year')->orderBy('month')
            ->get()
            ->map(fn($r) => [
                'label' => date('M Y', mktime(0, 0, 0, $r->month, 1, $r->year)),
                'total' => (float) $r->total,
            ]);

        $rentalUtilization = [
            ['label' => 'Active',    'count' => Rental::where('status', 'Active')->count()],
            ['label' => 'Completed', 'count' => Rental::where('status', 'Completed')->count()],
            ['label' => 'Overdue',   'count' => Rental::where('status', 'Overdue')->count()],
        ];

        $recentJobCards = JobCard::with('customer')->latest()->take(5)->get()->map(fn($jc) => [
            'number'   => $jc->card_number,
            'type'     => 'Sale',
            'customer' => $jc->customer?->name,
            'amount'   => $jc->total_cost,
            'status'   => $jc->status,
            'date'     => $jc->created_at->format('Y-m-d'),
        ]);

        $recentRentals = Rental::with('customer')->latest()->take(5)->get()->map(fn($r) => [
            'number'   => $r->rental_number,
            'type'     => 'Rental',
            'customer' => $r->customer?->name,
            'amount'   => $r->total_rent,
            'status'   => $r->status,
            'date'     => $r->created_at->format('Y-m-d'),
        ]);

        $recentTransactions = $recentJobCards
            ->concat($recentRentals)
            ->sortByDesc('date')
            ->values()
            ->take(8);

        return response()->json([
            'stats'                => $stats,
            'monthly_sales'        => $monthlySales,
            'rental_utilization'   => $rentalUtilization,
            'recent_transactions'  => $recentTransactions,
            'low_stock_alerts'     => ConsumableItem::whereRaw('current_stock <= low_stock_threshold')
                ->select('name', 'current_stock', 'low_stock_threshold')->get(),
            'overdue_rentals_list' => Rental::with('customer')->where('status', 'Overdue')
                ->take(5)->get()->map(fn($r) => [
                    'number'   => $r->rental_number,
                    'customer' => $r->customer?->name,
                    'end_date' => $r->end_date->format('Y-m-d'),
                ]),
        ]);
    }
}