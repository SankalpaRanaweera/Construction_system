<?php

namespace Database\Seeders;

use App\Models\ConsumableItem;
use App\Models\Customer;
use App\Models\JobCard;
use App\Models\ManufacturingItem;
use App\Models\RawMaterial;
use App\Models\Rental;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── USERS ──────────────────────────────────────────────
        $admin = User::create([
            'name'     => 'Admin User',
            'email'    => 'admin@buildtrack.com',
            'password' => Hash::make('password'),
            'role'     => 'admin',
        ]);

        User::create([
            'name'     => 'Site Agent',
            'email'    => 'agent@buildtrack.com',
            'password' => Hash::make('password'),
            'role'     => 'site_agent',
        ]);

        // ── CUSTOMERS ──────────────────────────────────────────
        $customersData = [
            ['name' => 'Rajesh Construction Co.',  'phone' => '+94771234567', 'email' => 'rajesh@construction.lk',  'company_name' => 'Rajesh Construction Co.',  'address' => '45 Galle Road, Colombo 03'],
            ['name' => 'Nimal Silva',               'phone' => '+94779876543', 'email' => 'nimal@email.com',         'company_name' => 'Silva Builders',           'address' => '12 Kandy Road, Peradeniya'],
            ['name' => 'Sunil Perera',              'phone' => '+94712345678', 'email' => 'sunil@pereradev.lk',      'company_name' => 'Perera Developers',        'address' => '78 High Level Road, Nugegoda'],
            ['name' => 'Amara Wijesinghe',          'phone' => '+94768765432', 'email' => 'amara@wije.com',          'company_name' => 'Wijesinghe & Sons',        'address' => '23 Station Road, Matara'],
            ['name' => 'Kasun Fernando',            'phone' => '+94753456789', 'email' => 'kasun@fern.lk',          'company_name' => 'Fernando Constructions',   'address' => '89 Main Street, Negombo'],
            ['name' => 'Priya Jayawardena',         'phone' => '+94774567890', 'email' => 'priya@jayaward.com',     'company_name' => 'Jayawardena Projects',     'address' => '34 Lake Drive, Colombo 07'],
            ['name' => 'Chanaka Dissanayake',       'phone' => '+94785678901', 'email' => 'chanaka@dis.lk',         'company_name' => 'Dissanayake Group',        'address' => '56 Temple Road, Kandy'],
            ['name' => 'Malini Rathnayake',         'phone' => '+94796789012', 'email' => 'malini@rath.com',        'company_name' => 'Rathnayake Builders',      'address' => '90 Beach Road, Galle'],
            ['name' => 'Saman Bandara',             'phone' => '+94707890123', 'email' => 'saman@bandara.lk',      'company_name' => 'Bandara Construction',     'address' => '11 Queens Road, Colombo 02'],
            ['name' => 'Thilini Gunasekara',        'phone' => '+94718901234', 'email' => 'thilini@guna.com',      'company_name' => 'Gunasekara & Partners',    'address' => '67 Mahaweli Road, Ampara'],
        ];

        foreach ($customersData as $c) Customer::create($c);

        // ── CONSUMABLE ITEMS ───────────────────────────────────
        $consumables = [
            ['name' => 'Portland Cement (50kg)',            'code' => 'CEM-001', 'unit_price' => 2200,  'current_stock' => 500,   'low_stock_threshold' => 50,   'description' => 'Standard Portland cement bag'],
            ['name' => 'Common Bricks',                     'code' => 'BRK-001', 'unit_price' => 12,    'current_stock' => 10000, 'low_stock_threshold' => 1000, 'description' => 'Standard red clay bricks'],
            ['name' => 'Interior White Paint (4L)',         'code' => 'PNT-001', 'unit_price' => 1850,  'current_stock' => 80,    'low_stock_threshold' => 15,   'description' => 'Premium interior white paint'],
            ['name' => 'Exterior Weatherproof Paint (4L)',  'code' => 'PNT-002', 'unit_price' => 2400,  'current_stock' => 60,    'low_stock_threshold' => 10,   'description' => 'Weatherproof exterior paint'],
            ['name' => 'Steel Rebar 12mm (per rod)',        'code' => 'STL-001', 'unit_price' => 450,   'current_stock' => 2000,  'low_stock_threshold' => 200,  'description' => '12mm deformed steel rebar'],
            ['name' => 'Steel Rebar 16mm (per rod)',        'code' => 'STL-002', 'unit_price' => 780,   'current_stock' => 1500,  'low_stock_threshold' => 150,  'description' => '16mm deformed steel rebar'],
            ['name' => 'Ceramic Floor Tiles 60x60 (sqm)',  'code' => 'TIL-001', 'unit_price' => 1200,  'current_stock' => 500,   'low_stock_threshold' => 50,   'description' => 'Premium ceramic floor tiles'],
            ['name' => 'PVC Water Pipe 4 inch (per m)',     'code' => 'PVC-001', 'unit_price' => 380,   'current_stock' => 400,   'low_stock_threshold' => 40,   'description' => 'Schedule 40 PVC pipe'],
            ['name' => 'Sand Bags (50kg)',                  'code' => 'SND-001', 'unit_price' => 350,   'current_stock' => 8,     'low_stock_threshold' => 20,   'description' => 'Fine construction sand bags'],
            ['name' => 'Roofing Sheets (Corrugated Iron)',  'code' => 'ROF-001', 'unit_price' => 3200,  'current_stock' => 120,   'low_stock_threshold' => 15,   'description' => 'Galvanized corrugated iron sheets'],
            ['name' => 'Timber 4x2 (per meter)',            'code' => 'TMB-001', 'unit_price' => 280,   'current_stock' => 600,   'low_stock_threshold' => 60,   'description' => 'Treated pine timber'],
            ['name' => 'Wire Mesh (per sqm)',               'code' => 'WMH-001', 'unit_price' => 420,   'current_stock' => 300,   'low_stock_threshold' => 30,   'description' => 'Galvanized wire mesh'],
            ['name' => 'Concrete Blocks (200x400x200)',     'code' => 'BLK-001', 'unit_price' => 85,    'current_stock' => 5000,  'low_stock_threshold' => 500,  'description' => 'Solid concrete blocks'],
            ['name' => 'Waterproofing Compound (5L)',       'code' => 'WPF-001', 'unit_price' => 1600,  'current_stock' => 45,    'low_stock_threshold' => 10,   'description' => 'Liquid waterproofing membrane'],
            ['name' => 'Adhesive Tile Grout (5kg)',         'code' => 'GRT-001', 'unit_price' => 650,   'current_stock' => 90,    'low_stock_threshold' => 15,   'description' => 'Non-sag tile adhesive grout'],
            ['name' => 'Electrical Conduit 1 inch (m)',     'code' => 'ELC-001', 'unit_price' => 120,   'current_stock' => 500,   'low_stock_threshold' => 50,   'description' => 'PVC electrical conduit'],
            ['name' => 'Plywood 18mm (4x8 sheet)',          'code' => 'PLY-001', 'unit_price' => 4800,  'current_stock' => 80,    'low_stock_threshold' => 10,   'description' => 'Marine grade plywood'],
            ['name' => 'Door Frame Set (Teak)',             'code' => 'DRF-001', 'unit_price' => 12000, 'current_stock' => 25,    'low_stock_threshold' => 5,    'description' => 'Solid teak door frame set'],
            ['name' => 'Window Burglar Bars (per unit)',    'code' => 'WBR-001', 'unit_price' => 2800,  'current_stock' => 40,    'low_stock_threshold' => 5,    'description' => 'Mild steel window bars'],
            ['name' => 'Anti-rust Primer Paint (4L)',       'code' => 'PRM-001', 'unit_price' => 1450,  'current_stock' => 5,     'low_stock_threshold' => 10,   'description' => 'Zinc phosphate anti-rust primer'],
        ];

        foreach ($consumables as $c) ConsumableItem::create($c);

        // ── MANUFACTURING / TOOLS ──────────────────────────────
        $mfgItems = [
            ['name' => 'Concrete Mixer 350L',       'code' => 'MIX-001', 'hourly_rent_rate' => 1500, 'max_lifetime_hours' => 5000,  'current_used_hours' => 1200, 'description' => 'Electric drum concrete mixer'],
            ['name' => 'Concrete Mixer 250L',       'code' => 'MIX-002', 'hourly_rent_rate' => 1200, 'max_lifetime_hours' => 4000,  'current_used_hours' => 3600, 'description' => 'Portable concrete mixer'],
            ['name' => 'Tower Scaffolding System',  'code' => 'SCA-001', 'hourly_rent_rate' => 800,  'max_lifetime_hours' => 8000,  'current_used_hours' => 2400, 'description' => '6m tower scaffolding set'],
            ['name' => 'Electric Jackhammer',       'code' => 'JCK-001', 'hourly_rent_rate' => 900,  'max_lifetime_hours' => 2000,  'current_used_hours' => 1800, 'description' => '1500W electric jackhammer'],
            ['name' => 'Plate Compactor',           'code' => 'CMP-001', 'hourly_rent_rate' => 700,  'max_lifetime_hours' => 3000,  'current_used_hours' => 500,  'description' => 'Vibratory plate compactor'],
            ['name' => 'Angle Grinder 9 inch',      'code' => 'GRD-001', 'hourly_rent_rate' => 400,  'max_lifetime_hours' => 1500,  'current_used_hours' => 200,  'description' => 'Heavy duty angle grinder'],
            ['name' => 'Water Pump 3 inch',         'code' => 'PMP-001', 'hourly_rent_rate' => 600,  'max_lifetime_hours' => 4000,  'current_used_hours' => 3200, 'description' => 'Diesel water pump'],
            ['name' => 'Tile Cutting Machine',      'code' => 'TLC-001', 'hourly_rent_rate' => 550,  'max_lifetime_hours' => 2500,  'current_used_hours' => 600,  'description' => 'Wet tile saw machine'],
            ['name' => 'Welding Machine 300A',      'code' => 'WLD-001', 'hourly_rent_rate' => 750,  'max_lifetime_hours' => 3500,  'current_used_hours' => 1400, 'description' => 'Arc welding machine'],
            ['name' => 'Portable Generator 5KVA',   'code' => 'GEN-001', 'hourly_rent_rate' => 1100, 'max_lifetime_hours' => 6000,  'current_used_hours' => 2000, 'description' => 'Diesel portable generator'],
            ['name' => 'Pneumatic Drill',           'code' => 'PDR-001', 'hourly_rent_rate' => 500,  'max_lifetime_hours' => 2000,  'current_used_hours' => 300,  'description' => 'Air-powered rock drill'],
            ['name' => 'Concrete Vibrator',         'code' => 'VIB-001', 'hourly_rent_rate' => 450,  'max_lifetime_hours' => 3000,  'current_used_hours' => 900,  'description' => 'Internal concrete vibrator'],
            ['name' => 'Mobile Crane 5T',           'code' => 'CRN-001', 'hourly_rent_rate' => 5000, 'max_lifetime_hours' => 10000, 'current_used_hours' => 4000, 'description' => '5-tonne mobile crane'],
            ['name' => 'Power Float Machine',       'code' => 'PFL-001', 'hourly_rent_rate' => 800,  'max_lifetime_hours' => 2500,  'current_used_hours' => 100,  'description' => 'Concrete power float trowel'],
            ['name' => 'Pressure Washer 200 Bar',   'code' => 'PWS-001', 'hourly_rent_rate' => 650,  'max_lifetime_hours' => 2000,  'current_used_hours' => 700,  'description' => 'High pressure washer'],
        ];

        foreach ($mfgItems as $m) ManufacturingItem::create($m);

        // ── RAW MATERIALS ──────────────────────────────────────
        $rawMaterials = [
            ['name' => 'River Sand (per cubic m)',          'code' => 'RSN-001', 'rent_rate_per_day' => 2500, 'rent_rate_per_week' => 15000, 'description' => 'Clean river sand'],
            ['name' => 'Crushed Gravel 3/4 inch',          'code' => 'GRV-001', 'rent_rate_per_day' => 3000, 'rent_rate_per_week' => 18000, 'description' => 'Crushed granite gravel'],
            ['name' => 'M-Sand (Manufactured Sand)',        'code' => 'MSN-001', 'rent_rate_per_day' => 2200, 'rent_rate_per_week' => 13000, 'description' => 'Manufactured sand substitute'],
            ['name' => 'Steel Rod Bundle 12mm (25 rods)',   'code' => 'SRD-001', 'rent_rate_per_day' => 5000, 'rent_rate_per_week' => 28000, 'description' => 'Bundle of 12mm steel rods'],
            ['name' => 'Formwork Panels (per panel)',       'code' => 'FWP-001', 'rent_rate_per_day' => 800,  'rent_rate_per_week' => 4500,  'description' => 'Plywood formwork panels'],
            ['name' => 'Rubble Stone (per cubic m)',        'code' => 'RBS-001', 'rent_rate_per_day' => 1800, 'rent_rate_per_week' => 10000, 'description' => 'Granite rubble stone'],
            ['name' => 'Quarry Dust (per cubic m)',         'code' => 'QDS-001', 'rent_rate_per_day' => 1500, 'rent_rate_per_week' => 8500,  'description' => 'Fine quarry dust'],
            ['name' => 'Lime Hydraulic (per bag)',          'code' => 'LIM-001', 'rent_rate_per_day' => 600,  'rent_rate_per_week' => 3500,  'description' => 'Hydraulic lime for masonry'],
            ['name' => 'Laterite Soil (per cubic m)',       'code' => 'LAT-001', 'rent_rate_per_day' => 1200, 'rent_rate_per_week' => 7000,  'description' => 'Laterite soil for filling'],
            ['name' => 'Hardcore Aggregate (per cubic m)',  'code' => 'HCA-001', 'rent_rate_per_day' => 2000, 'rent_rate_per_week' => 11500, 'description' => 'Sub-base aggregate'],
        ];

        foreach ($rawMaterials as $r) RawMaterial::create($r);

        // ── SAMPLE JOB CARDS ───────────────────────────────────
        $customerIds   = Customer::pluck('id')->toArray();
        $consumableIds = ConsumableItem::pluck('id')->toArray();
        $statuses      = ['Pending', 'Delivered', 'Received'];

        for ($i = 0; $i < 10; $i++) {
            $jc = JobCard::create([
                'customer_id' => $customerIds[array_rand($customerIds)],
                'total_cost'  => 0,
                'status'      => $statuses[array_rand($statuses)],
                'notes'       => 'Demo job card #' . ($i + 1),
                'created_by'  => $admin->id,
                'created_at'  => now()->subDays(rand(0, 90)),
                'updated_at'  => now()->subDays(rand(0, 90)),
            ]);

            $total = 0;
            $picks = array_rand($consumableIds, 2);
            foreach ((array) $picks as $consumableId) {
                $item     = ConsumableItem::find($consumableId);
                $qty      = rand(2, 20);
                $subtotal = $item->unit_price * $qty;
                $total   += $subtotal;
                $jc->items()->create([
                    'consumable_item_id' => $consumableId,
                    'quantity'           => $qty,
                    'unit_price'         => $item->unit_price,
                    'subtotal'           => $subtotal,
                ]);
            }
            $jc->update(['total_cost' => $total]);
        }

        // ── SAMPLE RENTALS ─────────────────────────────────────
        $mfgIds      = ManufacturingItem::pluck('id')->toArray();
        $rawIds      = RawMaterial::pluck('id')->toArray();
        $rStatuses   = ['Active', 'Completed', 'Overdue'];

        for ($i = 0; $i < 8; $i++) {
            $start  = now()->subDays(rand(5, 60));
            $end    = $start->copy()->addDays(rand(3, 21));
            $estHrs = rand(20, 120);

            $rental = Rental::create([
                'customer_id'      => $customerIds[array_rand($customerIds)],
                'start_date'       => $start,
                'end_date'         => $end,
                'estimated_hours'  => $estHrs,
                'total_rent'       => 0,
                'status'           => $rStatuses[array_rand($rStatuses)],
                'notes'            => 'Demo rental #' . ($i + 1),
                'created_by'       => $admin->id,
            ]);

            $total = 0;

            // Add a manufacturing item
            $mfgId  = $mfgIds[array_rand($mfgIds)];
            $mfg    = ManufacturingItem::find($mfgId);
            $sub    = $mfg->hourly_rent_rate * $estHrs;
            $total += $sub;
            $rental->items()->create([
                'item_type' => 'manufacturing',
                'item_id'   => $mfgId,
                'quantity'  => 1,
                'rate'      => $mfg->hourly_rent_rate,
                'subtotal'  => $sub,
            ]);

            // Optionally add a raw material
            if ($i % 2 === 0) {
                $rawId  = $rawIds[array_rand($rawIds)];
                $raw    = RawMaterial::find($rawId);
                $days   = max(1, $start->diffInDays($end));
                $sub2   = $raw->rent_rate_per_day * $days;
                $total += $sub2;
                $rental->items()->create([
                    'item_type' => 'raw',
                    'item_id'   => $rawId,
                    'quantity'  => 1,
                    'rate'      => $raw->rent_rate_per_day,
                    'subtotal'  => $sub2,
                ]);
            }

            $rental->update(['total_rent' => $total]);
        }
    }
}