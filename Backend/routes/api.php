<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ConsumableItemController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\JobCardController;
use App\Http\Controllers\Api\ManufacturingItemController;
use App\Http\Controllers\Api\RawMaterialController;
use App\Http\Controllers\Api\RentalController;
use App\Http\Controllers\Api\TransactionController;
use Illuminate\Support\Facades\Route;


// ── Public route (no auth needed) ─────────────────────────
Route::post('/login', [AuthController::class, 'login']);

// ── Protected routes ───────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // ── Admin only ─────────────────────────────────────────
    Route::middleware('role:admin')->group(function () {

        Route::apiResource('customers',           CustomerController::class);
        Route::apiResource('consumable-items',    ConsumableItemController::class);
        Route::apiResource('manufacturing-items', ManufacturingItemController::class);
        Route::apiResource('raw-materials',       RawMaterialController::class);

        Route::post('/job-cards',                    [JobCardController::class, 'store']);
        Route::delete('/job-cards/{jobCard}',        [JobCardController::class, 'destroy']);

        Route::post('/rentals',               [RentalController::class, 'store']);
        Route::delete('/rentals/{rental}',    [RentalController::class, 'destroy']);

        Route::apiResource('documents', DocumentController::class)->except(['update']);
    });

    // ── Admin + Site Agent ─────────────────────────────────
    Route::middleware('role:admin,site_agent')->group(function () {

        Route::get('/job-cards',                         [JobCardController::class, 'index']);
        Route::get('/job-cards/{jobCard}',               [JobCardController::class, 'show']);
        Route::patch('/job-cards/{jobCard}/status',      [JobCardController::class, 'updateStatus']);

        Route::get('/rentals',                           [RentalController::class, 'index']);
        Route::get('/rentals/{rental}',                  [RentalController::class, 'show']);
        Route::patch('/rentals/{rental}/status',         [RentalController::class, 'updateStatus']);

        Route::get('/transactions',                      [TransactionController::class, 'index']);
    });
});