<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class JobController extends Controller
{
    public function index(): JsonResponse
    {
        $jobs = DB::table('jobs')
            ->where('status', 'active')
            ->orderByDesc('id')
            ->get()
            ->map(function ($row) {
                $row->requirements = json_decode($row->requirements ?? '[]', true) ?: [];
                $row->is_verified = (bool) $row->is_verified;
                return $row;
            });

        return response()->json(['data' => $jobs]);
    }

    public function apply(Request $request, int $id): JsonResponse
    {
        $jobExists = DB::table('jobs')->where('id', $id)->where('status', 'active')->exists();
        if (!$jobExists) {
            return response()->json(['message' => 'Lowongan tidak ditemukan atau sudah tutup.'], 404);
        }

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'whatsapp' => ['required', 'string', 'max:30'],
            'portfolio_url' => ['nullable', 'string', 'max:255'],
            'cover_note' => ['nullable', 'string', 'max:1500'],
        ]);

        $code = 'TKJOB-' . strtoupper(Str::random(6));

        $appId = DB::table('job_applications')->insertGetId([
            'application_code' => $code,
            'job_id' => $id,
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'whatsapp' => $validated['whatsapp'],
            'portfolio_url' => $validated['portfolio_url'] ?? null,
            'cover_note' => $validated['cover_note'] ?? null,
            'status' => 'submitted',
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => 'Lamaran berhasil dikirim.',
            'data' => [
                'id' => $appId,
                'application_code' => $code,
            ],
        ], 201);
    }
}
