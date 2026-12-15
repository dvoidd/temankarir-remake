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
            'promo_code' => ['nullable', 'string', 'max:40'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'ats_score_estimate' => ['nullable', 'integer', 'min:0', 'max:100'],
        ]);

        $pkg = DB::table('cv_packages')->where('id', $validated['package_id'])->first();
        $basePrice = (int) $pkg->price;
        $promo = strtoupper(trim($validated['promo_code'] ?? ''));
        $discount = 0;
        if ($promo !== '' && strlen($promo) >= 4) {
            $discount = (int) round($basePrice * 0.10);
        }
        $total = max(0, $basePrice - $discount);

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
            'promo_code' => $promo !== '' ? $promo : null,
            'discount_amount' => $discount,
            'total_amount' => $total,
            'status' => 'pending',
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => 'Pesanan Teman Buat CV berhasil dicatat.',
            'data' => [
                'id' => $id,
                'order_code' => $code,
                'package_name' => $pkg->name,
                'base_amount' => $basePrice,
                'discount_amount' => $discount,
                'total_amount' => $total,
                'promo_code' => $promo !== '' ? $promo : null,
                'payment' => [
                    'method' => 'Transfer Bank Mandiri (manual)',
                    'bank_name' => 'Bank Mandiri',
                    'account_number' => '174-008-156-1995',
                    'account_holder' => 'PT Teman Karir Indonesia',
                    'whatsapp_number' => '628981561995',
                    'verification_sla' => 'Maksimal 1x24 jam',
                ],
            ],
        ], 201);
    }
}
