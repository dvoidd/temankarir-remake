<?php

use App\Http\Controllers\Api\AcademyController;
use App\Http\Controllers\Api\CvController;
use App\Http\Controllers\Api\JobController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    try {
        DB::select('SELECT 1');
        $db = true;
    } catch (\Throwable $e) {
        $db = false;
    }

    return response()->json([
        'service' => 'temankarir-laravel-api',
        'status' => $db ? 'ok' : 'degraded',
        'db_connected' => $db,
    ]);
});

// 1. Teman Karir Academy
Route::get('/academy', [AcademyController::class, 'index']);
Route::post('/academy/register', [AcademyController::class, 'register']);

// 2. Teman Buat CV
Route::get('/cv/packages', [CvController::class, 'packages']);
Route::post('/cv/order', [CvController::class, 'order']);

// 3. Teman Cari Kerja
Route::get('/jobs', [JobController::class, 'index']);
Route::post('/jobs/{id}/apply', [JobController::class, 'apply']);
