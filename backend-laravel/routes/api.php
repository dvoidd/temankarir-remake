<?php

use App\Http\Controllers\Api\AcademyController;
use App\Http\Controllers\Api\AdminController;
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

// 4. Admin Panel API
Route::prefix('admin')->group(function () {
    Route::post('/login', [AdminController::class, 'login']);
    Route::post('/logout', [AdminController::class, 'logout']);
    Route::get('/me', [AdminController::class, 'me']);
    Route::get('/dashboard', [AdminController::class, 'dashboard']);

    Route::get('/academy', [AdminController::class, 'academyIndex']);
    Route::post('/academy', [AdminController::class, 'academyStore']);
    Route::put('/academy/{id}', [AdminController::class, 'academyUpdate']);
    Route::delete('/academy/{id}', [AdminController::class, 'academyDestroy']);
    Route::get('/academy/registrations', [AdminController::class, 'academyRegistrations']);
    Route::patch('/academy/registrations/{id}', [AdminController::class, 'updateRegistrationStatus']);

    Route::get('/cv/packages', [AdminController::class, 'cvPackagesIndex']);
    Route::post('/cv/packages', [AdminController::class, 'cvPackagesStore']);
    Route::put('/cv/packages/{id}', [AdminController::class, 'cvPackagesUpdate']);
    Route::delete('/cv/packages/{id}', [AdminController::class, 'cvPackagesDestroy']);
    Route::get('/cv/orders', [AdminController::class, 'cvOrders']);
    Route::patch('/cv/orders/{id}', [AdminController::class, 'updateCvOrderStatus']);

    Route::get('/jobs', [AdminController::class, 'jobsIndex']);
    Route::post('/jobs', [AdminController::class, 'jobsStore']);
    Route::post('/jobs/sync-talenika', [AdminController::class, 'jobsSyncTalenika']);
    Route::put('/jobs/{id}', [AdminController::class, 'jobsUpdate']);
    Route::delete('/jobs/{id}', [AdminController::class, 'jobsDestroy']);
    Route::get('/jobs/applications', [AdminController::class, 'jobApplications']);
    Route::patch('/jobs/applications/{id}', [AdminController::class, 'updateJobApplicationStatus']);
});
