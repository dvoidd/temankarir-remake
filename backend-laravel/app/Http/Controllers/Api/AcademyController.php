<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AcademyController extends Controller
{
    public function index(): JsonResponse
    {
        $programs = DB::table('academy_programs')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->get()
            ->map(function ($row) {
                $row->highlights = json_decode($row->highlights ?? '[]', true) ?: [];
                $row->is_featured = (bool) $row->is_featured;
                return $row;
            });

        return response()->json(['data' => $programs]);
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'program_id' => ['required', 'integer', 'exists:academy_programs,id'],
            'full_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'whatsapp' => ['required', 'string', 'max:30'],
            'city' => ['nullable', 'string', 'max:100'],
            'package_type' => ['nullable', 'string', 'max:60'],
            'teammates' => ['nullable', 'string', 'max:255'],
            'promo_code' => ['nullable', 'string', 'max:40'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $program = DB::table('academy_programs')->where('id', $validated['program_id'])->first();
        $packageType = $validated['package_type'] ?? 'Individu';

        if ($packageType === 'Paket 3 Orang' && strlen(trim($validated['teammates'] ?? '')) < 5) {
            return response()->json([
                'message' => 'Paket 3 Orang: tulis nama & nomor WhatsApp 2 temanmu dulu, ya.',
            ], 422);
        }

        $basePrice = (int) $program->price;
        if ($packageType === 'Paket 3 Orang') {
            $basePrice = str_contains(strtolower($program->title), 'human capital') ? 375000 : $basePrice * 3;
        }

        $promo = strtoupper(trim($validated['promo_code'] ?? ''));
        $discount = 0;
        if ($promo !== '' && strlen($promo) >= 4) {
            $discount = (int) round($basePrice * 0.10);
        }
        $total = max(0, $basePrice - $discount);

        $code = 'TKA-' . strtoupper(Str::random(6));

        $id = DB::table('academy_registrations')->insertGetId([
            'registration_code' => $code,
            'program_id' => $validated['program_id'],
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'whatsapp' => $validated['whatsapp'],
            'city' => $validated['city'] ?? null,
            'package_type' => $packageType,
            'teammates' => $validated['teammates'] ?? null,
            'promo_code' => $promo !== '' ? $promo : null,
            'discount_amount' => $discount,
            'total_amount' => $total,
            'notes' => $validated['notes'] ?? null,
            'payment_status' => 'pending',
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => 'Pesanan pendaftaran berhasil tercatat.',
            'data' => [
                'id' => $id,
                'registration_code' => $code,
                'program_title' => $program->title,
                'schedule_label' => $program->schedule_label,
                'package_type' => $packageType,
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
