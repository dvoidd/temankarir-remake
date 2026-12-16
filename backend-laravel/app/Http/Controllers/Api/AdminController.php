<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    private function authenticate(Request $request): ?object
    {
        $header = $request->header('Authorization', '');
        if (!str_starts_with($header, 'Bearer ')) {
            return null;
        }
        $token = trim(substr($header, 7));
        if ($token === '') {
            return null;
        }

        return DB::table('admin_tokens')
            ->join('admin_users', 'admin_users.id', '=', 'admin_tokens.admin_id')
            ->where('admin_tokens.token', $token)
            ->where('admin_tokens.expires_at', '>', now())
            ->select('admin_users.id', 'admin_users.username', 'admin_users.email', 'admin_users.name')
            ->first();
    }

    private function unauthorized(): JsonResponse
    {
        return response()->json(['message' => 'Sesi admin tidak valid atau sudah berakhir.'], 401);
    }

    private function uniqueSlug(string $table, string $text, ?int $ignoreId = null): string
    {
        $base = Str::slug($text) ?: 'item';
        $slug = $base;
        $i = 1;
        while (
            DB::table($table)
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $i++;
        }
        return $slug;
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $admin = DB::table('admin_users')
            ->where('username', $validated['username'])
            ->orWhere('email', $validated['username'])
            ->first();

        if (!$admin || !password_verify($validated['password'], $admin->password_hash)) {
            return response()->json(['message' => 'Username/email atau password salah.'], 401);
        }

        $token = Str::random(64);
        DB::table('admin_tokens')->insert([
            'admin_id' => $admin->id,
            'token' => $token,
            'expires_at' => now()->addDays(7),
            'created_at' => now(),
        ]);

        return response()->json([
            'token' => $token,
            'admin' => [
                'id' => $admin->id,
                'username' => $admin->username,
                'email' => $admin->email,
                'name' => $admin->name,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $header = $request->header('Authorization', '');
        if (str_starts_with($header, 'Bearer ')) {
            $token = trim(substr($header, 7));
            DB::table('admin_tokens')->where('token', $token)->delete();
        }
        return response()->json(['message' => 'Logout berhasil.']);
    }

    public function me(Request $request): JsonResponse
    {
        $admin = $this->authenticate($request);
        if (!$admin) {
            return $this->unauthorized();
        }
        return response()->json(['admin' => $admin]);
    }

    public function dashboard(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        return response()->json([
            'data' => [
                'academy_programs' => DB::table('academy_programs')->count(),
                'academy_registrations' => DB::table('academy_registrations')->count(),
                'cv_packages' => DB::table('cv_packages')->count(),
                'cv_orders' => DB::table('cv_orders')->count(),
                'jobs_active' => DB::table('jobs')->where('status', 'active')->count(),
                'jobs_total' => DB::table('jobs')->count(),
                'job_applications' => DB::table('job_applications')->count(),
            ],
        ]);
    }

    // === ACADEMY PROGRAMS ===
    public function academyIndex(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $rows = DB::table('academy_programs')->orderByDesc('id')->get()->map(function ($row) {
            $row->highlights = json_decode($row->highlights ?? '[]', true) ?: [];
            $row->is_featured = (bool) $row->is_featured;
            return $row;
        });

        return response()->json(['data' => $rows]);
    }

    public function academyStore(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $v = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'in:intensif,online,roadshow,personal,rekaman'],
            'mode' => ['required', 'string', 'max:100'],
            'schedule_label' => ['required', 'string', 'max:150'],
            'price' => ['required', 'integer', 'min:0'],
            'original_price' => ['nullable', 'integer', 'min:0'],
            'price_note' => ['nullable', 'string', 'max:120'],
            'summary' => ['required', 'string'],
            'highlights' => ['required', 'array', 'min:1'],
            'highlights.*' => ['string', 'max:255'],
            'is_featured' => ['boolean'],
            'status' => ['required', 'in:open,soon,closed'],
        ]);

        $id = DB::table('academy_programs')->insertGetId([
            'slug' => $this->uniqueSlug('academy_programs', $v['title']),
            'title' => $v['title'],
            'category' => $v['category'],
            'mode' => $v['mode'],
            'schedule_label' => $v['schedule_label'],
            'price' => $v['price'],
            'original_price' => $v['original_price'] ?? null,
            'price_note' => $v['price_note'] ?? null,
            'summary' => $v['summary'],
            'highlights' => json_encode(array_values($v['highlights'])),
            'is_featured' => !empty($v['is_featured']),
            'status' => $v['status'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['message' => 'Pelatihan berhasil ditambahkan.', 'id' => $id], 201);
    }

    public function academyUpdate(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        if (!DB::table('academy_programs')->where('id', $id)->exists()) {
            return response()->json(['message' => 'Pelatihan tidak ditemukan.'], 404);
        }

        $v = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'in:intensif,online,roadshow,personal,rekaman'],
            'mode' => ['required', 'string', 'max:100'],
            'schedule_label' => ['required', 'string', 'max:150'],
            'price' => ['required', 'integer', 'min:0'],
            'original_price' => ['nullable', 'integer', 'min:0'],
            'price_note' => ['nullable', 'string', 'max:120'],
            'summary' => ['required', 'string'],
            'highlights' => ['required', 'array', 'min:1'],
            'highlights.*' => ['string', 'max:255'],
            'is_featured' => ['boolean'],
            'status' => ['required', 'in:open,soon,closed'],
        ]);

        DB::table('academy_programs')->where('id', $id)->update([
            'title' => $v['title'],
            'category' => $v['category'],
            'mode' => $v['mode'],
            'schedule_label' => $v['schedule_label'],
            'price' => $v['price'],
            'original_price' => $v['original_price'] ?? null,
            'price_note' => $v['price_note'] ?? null,
            'summary' => $v['summary'],
            'highlights' => json_encode(array_values($v['highlights'])),
            'is_featured' => !empty($v['is_featured']),
            'status' => $v['status'],
            'updated_at' => now(),
        ]);

        return response()->json(['message' => 'Pelatihan berhasil diperbarui.']);
    }

    public function academyDestroy(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $deleted = DB::table('academy_programs')->where('id', $id)->delete();
        if (!$deleted) {
            return response()->json(['message' => 'Pelatihan tidak ditemukan.'], 404);
        }
        return response()->json(['message' => 'Pelatihan berhasil dihapus.']);
    }

    public function academyRegistrations(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $rows = DB::table('academy_registrations as r')
            ->leftJoin('academy_programs as p', 'p.id', '=', 'r.program_id')
            ->select('r.*', 'p.title as program_title')
            ->orderByDesc('r.id')
            ->get();

        return response()->json(['data' => $rows]);
    }

    public function updateRegistrationStatus(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $v = $request->validate(['payment_status' => ['required', 'in:pending,paid,cancelled']]);
        DB::table('academy_registrations')->where('id', $id)->update(['payment_status' => $v['payment_status']]);
        return response()->json(['message' => 'Status pendaftaran diperbarui.']);
    }

    // === CV PACKAGES & ORDERS ===
    public function cvPackagesIndex(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $rows = DB::table('cv_packages')->orderByDesc('id')->get()->map(function ($row) {
            $row->deliverables = json_decode($row->deliverables ?? '[]', true) ?: [];
            $row->is_popular = (bool) $row->is_popular;
            return $row;
        });

        return response()->json(['data' => $rows]);
    }

    public function cvPackagesStore(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $v = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'price' => ['required', 'integer', 'min:0'],
            'original_price' => ['nullable', 'integer', 'min:0'],
            'turnaround' => ['required', 'string', 'max:80'],
            'deliverables' => ['required', 'array', 'min:1'],
            'deliverables.*' => ['string', 'max:255'],
            'description' => ['required', 'string'],
            'is_popular' => ['boolean'],
        ]);

        $id = DB::table('cv_packages')->insertGetId([
            'slug' => $this->uniqueSlug('cv_packages', $v['name']),
            'name' => $v['name'],
            'price' => $v['price'],
            'original_price' => $v['original_price'] ?? null,
            'turnaround' => $v['turnaround'],
            'deliverables' => json_encode(array_values($v['deliverables'])),
            'description' => $v['description'],
            'is_popular' => !empty($v['is_popular']),
            'created_at' => now(),
        ]);

        return response()->json(['message' => 'Paket CV berhasil ditambahkan.', 'id' => $id], 201);
    }

    public function cvPackagesUpdate(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        if (!DB::table('cv_packages')->where('id', $id)->exists()) {
            return response()->json(['message' => 'Paket CV tidak ditemukan.'], 404);
        }

        $v = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'price' => ['required', 'integer', 'min:0'],
            'original_price' => ['nullable', 'integer', 'min:0'],
            'turnaround' => ['required', 'string', 'max:80'],
            'deliverables' => ['required', 'array', 'min:1'],
            'deliverables.*' => ['string', 'max:255'],
            'description' => ['required', 'string'],
            'is_popular' => ['boolean'],
        ]);

        DB::table('cv_packages')->where('id', $id)->update([
            'name' => $v['name'],
            'price' => $v['price'],
            'original_price' => $v['original_price'] ?? null,
            'turnaround' => $v['turnaround'],
            'deliverables' => json_encode(array_values($v['deliverables'])),
            'description' => $v['description'],
            'is_popular' => !empty($v['is_popular']),
        ]);

        return response()->json(['message' => 'Paket CV berhasil diperbarui.']);
    }

    public function cvPackagesDestroy(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $deleted = DB::table('cv_packages')->where('id', $id)->delete();
        if (!$deleted) {
            return response()->json(['message' => 'Paket CV tidak ditemukan.'], 404);
        }
        return response()->json(['message' => 'Paket CV berhasil dihapus.']);
    }

    public function cvOrders(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $rows = DB::table('cv_orders as o')
            ->leftJoin('cv_packages as p', 'p.id', '=', 'o.package_id')
            ->select('o.*', 'p.name as package_name')
            ->orderByDesc('o.id')
            ->get();

        return response()->json(['data' => $rows]);
    }

    public function updateCvOrderStatus(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $v = $request->validate(['status' => ['required', 'in:pending,in_review,completed']]);
        DB::table('cv_orders')->where('id', $id)->update(['status' => $v['status']]);
        return response()->json(['message' => 'Status order CV diperbarui.']);
    }

    // === JOBS & APPLICATIONS ===
    public function jobsIndex(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $rows = DB::table('jobs')->orderByDesc('id')->get()->map(function ($row) {
            $row->requirements = json_decode($row->requirements ?? '[]', true) ?: [];
            $row->is_verified = (bool) $row->is_verified;
            return $row;
        });

        return response()->json(['data' => $rows]);
    }

    public function jobsStore(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $v = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'company' => ['required', 'string', 'max:160'],
            'location' => ['required', 'string', 'max:120'],
            'region' => ['required', 'string', 'max:60'],
            'work_type' => ['required', 'in:Full-time,Part-time,Internship,Contract,Freelance'],
            'work_mode' => ['required', 'in:On-site,Hybrid,Remote'],
            'salary_range' => ['nullable', 'string', 'max:100'],
            'deadline' => ['required', 'date'],
            'description' => ['required', 'string'],
            'requirements' => ['required', 'array', 'min:1'],
            'requirements.*' => ['string', 'max:255'],
            'is_verified' => ['boolean'],
            'source' => ['nullable', 'string', 'max:60'],
            'external_apply_url' => ['nullable', 'url', 'max:255'],
            'status' => ['required', 'in:active,expired'],
        ]);

        $id = DB::table('jobs')->insertGetId([
            'slug' => $this->uniqueSlug('jobs', $v['title'] . '-' . $v['company']),
            'title' => $v['title'],
            'company' => $v['company'],
            'location' => $v['location'],
            'region' => $v['region'],
            'work_type' => $v['work_type'],
            'work_mode' => $v['work_mode'],
            'salary_range' => $v['salary_range'] ?? null,
            'deadline' => $v['deadline'],
            'description' => $v['description'],
            'requirements' => json_encode(array_values($v['requirements'])),
            'is_verified' => $v['is_verified'] ?? true,
            'source' => $v['source'] ?? 'Talenika',
            'external_apply_url' => $v['external_apply_url'] ?? null,
            'status' => $v['status'],
            'created_at' => now(),
        ]);

        return response()->json(['message' => 'Lowongan berhasil ditambahkan.', 'id' => $id], 201);
    }

    public function jobsUpdate(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        if (!DB::table('jobs')->where('id', $id)->exists()) {
            return response()->json(['message' => 'Lowongan tidak ditemukan.'], 404);
        }

        $v = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'company' => ['required', 'string', 'max:160'],
            'location' => ['required', 'string', 'max:120'],
            'region' => ['required', 'string', 'max:60'],
            'work_type' => ['required', 'in:Full-time,Part-time,Internship,Contract,Freelance'],
            'work_mode' => ['required', 'in:On-site,Hybrid,Remote'],
            'salary_range' => ['nullable', 'string', 'max:100'],
            'deadline' => ['required', 'date'],
            'description' => ['required', 'string'],
            'requirements' => ['required', 'array', 'min:1'],
            'requirements.*' => ['string', 'max:255'],
            'is_verified' => ['boolean'],
            'source' => ['nullable', 'string', 'max:60'],
            'external_apply_url' => ['nullable', 'url', 'max:255'],
            'status' => ['required', 'in:active,expired'],
        ]);

        DB::table('jobs')->where('id', $id)->update([
            'title' => $v['title'],
            'company' => $v['company'],
            'location' => $v['location'],
            'region' => $v['region'],
            'work_type' => $v['work_type'],
            'work_mode' => $v['work_mode'],
            'salary_range' => $v['salary_range'] ?? null,
            'deadline' => $v['deadline'],
            'description' => $v['description'],
            'requirements' => json_encode(array_values($v['requirements'])),
            'is_verified' => $v['is_verified'] ?? true,
            'source' => $v['source'] ?? 'Talenika',
            'external_apply_url' => $v['external_apply_url'] ?? null,
            'status' => $v['status'],
        ]);

        return response()->json(['message' => 'Lowongan berhasil diperbarui.']);
    }

    public function jobsDestroy(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $deleted = DB::table('jobs')->where('id', $id)->delete();
        if (!$deleted) {
            return response()->json(['message' => 'Lowongan tidak ditemukan.'], 404);
        }
        return response()->json(['message' => 'Lowongan berhasil dihapus.']);
    }

    public function jobsSyncTalenika(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $ctx = stream_context_create(['http' => ['timeout' => 15, 'header' => "User-Agent: TemanKarirRemake/1.0\r\n"]]);
        $raw = @file_get_contents('https://temankarir.id/wp-json/wp/v2/job-listings?per_page=50', false, $ctx);
        if ($raw === false) {
            return response()->json(['message' => 'Gagal mengambil data lowongan dari temankarir.id.'], 502);
        }

        $items = json_decode($raw, true);
        if (!is_array($items)) {
            return response()->json(['message' => 'Respons temankarir.id tidak valid.'], 502);
        }

        $synced = 0;
        $created = 0;
        foreach ($items as $item) {
            $title = html_entity_decode(strip_tags((string) ($item['title']['rendered'] ?? '')), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            if ($title === '') {
                continue;
            }
            $contentHtml = (string) ($item['content']['rendered'] ?? '');
            preg_match('/https:\/\/talenika\.com\/[^"'<\s]+/i', $contentHtml, $m);
            $talenikaUrl = $m[0] ?? null;
            if (!$talenikaUrl) {
                continue;
            }

            $plainDesc = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($contentHtml), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
            $plainDesc = mb_substr($plainDesc, 0, 500);
            $slug = (string) ($item['slug'] ?? $this->uniqueSlug('jobs', $title));

            $existing = DB::table('jobs')
                ->where('external_apply_url', $talenikaUrl)
                ->orWhere('slug', $slug)
                ->first();

            if ($existing) {
                DB::table('jobs')->where('id', $existing->id)->update([
                    'source' => 'Talenika',
                    'external_apply_url' => $talenikaUrl,
                    'status' => 'active',
                ]);
                $synced++;
            } else {
                DB::table('jobs')->insert([
                    'slug' => $this->uniqueSlug('jobs', $slug),
                    'title' => $title,
                    'company' => 'Mitra Talenika',
                    'location' => 'Makassar / Indonesia',
                    'region' => 'Makassar',
                    'work_type' => 'Full-time',
                    'work_mode' => 'On-site',
                    'salary_range' => null,
                    'deadline' => now()->addDays(30)->format('Y-m-d'),
                    'description' => $plainDesc ?: 'Lowongan terverifikasi bersumber dari Talenika.',
                    'requirements' => json_encode(['Lihat detail persyaratan di halaman Talenika']),
                    'is_verified' => true,
                    'source' => 'Talenika',
                    'external_apply_url' => $talenikaUrl,
                    'status' => 'active',
                    'created_at' => now(),
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => "Sinkronisasi Talenika selesai: {$created} baru, {$synced} diperbarui.",
            'created' => $created,
            'updated' => $synced,
        ]);
    }

    public function jobApplications(Request $request): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $rows = DB::table('job_applications as a')
            ->leftJoin('jobs as j', 'j.id', '=', 'a.job_id')
            ->select('a.*', 'j.title as job_title', 'j.company as company')
            ->orderByDesc('a.id')
            ->get();

        return response()->json(['data' => $rows]);
    }

    public function updateJobApplicationStatus(Request $request, int $id): JsonResponse
    {
        if (!$this->authenticate($request)) {
            return $this->unauthorized();
        }

        $v = $request->validate(['status' => ['required', 'in:submitted,shortlisted,rejected']]);
        DB::table('job_applications')->where('id', $id)->update(['status' => $v['status']]);
        return response()->json(['message' => 'Status lamaran diperbarui.']);
    }
}
