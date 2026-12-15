<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CvController extends Controller
{
    public function packages(): JsonResponse
    {
        $packages = DB::table('cv_packages')
            ->orderByDesc('is_popular')
            ->orderBy('id')
            ->get()
            ->map(function ($row) {
                $row->deliverables = json_decode($row->deliverables ?? '[]', true) ?: [];
                $row->is_popular = (bool) $row->is_popular;
                return $row;
            });

        return response()->json(['data' => $packages]);
    }

    public function order(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'package_id' => ['required', 'integer', 'exists:cv_packages,id'],
            'full_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'whatsapp' => ['required', 'string', 'max:30'],
            'target_role' => ['required', 'string', 'max:150'],
            'experience_level' => ['nullable', 'string', 'max:80'],
            'current_cv_url' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'ats_score_estimate' => ['nullable', 'integer', 'min:0', 'max:100'],
        ]);

        $code = 'TKCV-' . strtoupper(Str::random(6));

        $id = DB::table('cv_orders')->insertGetId([
            'order_code' => $code,
            'package_id' => $validated['package_id'],
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'whatsapp' => $validated['whatsapp'],
            'target_role' => $validated['target_role'],
            'experience_level' => $validated['experience_level'] ?? 'Fresh Graduate',
            'current_cv_url' => $validated['current_cv_url'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'ats_score_estimate' => $validated['ats_score_estimate'] ?? null,
            'status' => 'pending',
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => 'Pesanan Teman Buat CV berhasil dibuat.',
            'data' => [
                'id' => $id,
                'order_code' => $code,
            ],
        ], 201);
    }
}
