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
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $code = 'TKA-' . strtoupper(Str::random(6));

        $id = DB::table('academy_registrations')->insertGetId([
            'registration_code' => $code,
            'program_id' => $validated['program_id'],
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'whatsapp' => $validated['whatsapp'],
            'city' => $validated['city'] ?? null,
            'package_type' => $validated['package_type'] ?? 'Individu',
            'notes' => $validated['notes'] ?? null,
            'payment_status' => 'pending',
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => 'Pendaftaran Teman Karir Academy berhasil disimpan.',
            'data' => [
                'id' => $id,
                'registration_code' => $code,
            ],
        ], 201);
    }
}
