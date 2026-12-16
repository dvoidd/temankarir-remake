use axum::{
    extract::{Query, State},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use sqlx::{mysql::MySqlPoolOptions, MySqlPool, Row};
use std::{env, net::SocketAddr, sync::Arc};
use tower_http::cors::CorsLayer;

#[derive(Clone)]
struct AppState {
    db: MySqlPool,
}

#[derive(Serialize)]
struct HealthResponse {
    service: &'static str,
    status: &'static str,
    db_connected: bool,
}

#[derive(Serialize)]
struct StatsResponse {
    academy_programs: i64,
    active_jobs: i64,
    cv_packages: i64,
    total_registrations: i64,
    total_cv_orders: i64,
    total_job_applications: i64,
}

#[derive(Deserialize)]
struct JobSearchQuery {
    q: Option<String>,
    region: Option<String>,
    work_type: Option<String>,
    sort: Option<String>,
}

#[derive(Serialize)]
struct JobItem {
    id: u64,
    slug: String,
    title: String,
    company: String,
    location: String,
    region: String,
    work_type: String,
    work_mode: String,
    salary_range: Option<String>,
    deadline: String,
    description: String,
    requirements: serde_json::Value,
    is_verified: bool,
    source: String,
    external_apply_url: Option<String>,
}

#[derive(Deserialize)]
struct CvAnalyzeRequest {
    cv_text: String,
    target_role: Option<String>,
}

#[derive(Serialize)]
struct CvAnalyzeResponse {
    score: u8,
    grade: &'static str,
    matched_keywords: Vec<String>,
    missing_keywords: Vec<String>,
    recommendations: Vec<String>,
}

async fn health(State(state): State<Arc<AppState>>) -> Json<HealthResponse> {
    let db_ok = sqlx::query("SELECT 1").execute(&state.db).await.is_ok();
    Json(HealthResponse {
        service: "temankarir-rust-engine",
        status: if db_ok { "ok" } else { "degraded" },
        db_connected: db_ok,
    })
}

async fn stats(State(state): State<Arc<AppState>>) -> Result<Json<StatsResponse>, StatusCode> {
    let row = sqlx::query(
        "SELECT
            (SELECT COUNT(*) FROM academy_programs WHERE status = 'open') AS academy_programs,
            (SELECT COUNT(*) FROM jobs WHERE status = 'active') AS active_jobs,
            (SELECT COUNT(*) FROM cv_packages) AS cv_packages,
            (SELECT COUNT(*) FROM academy_registrations) AS total_registrations,
            (SELECT COUNT(*) FROM cv_orders) AS total_cv_orders,
            (SELECT COUNT(*) FROM job_applications) AS total_job_applications"
    )
    .fetch_one(&state.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(StatsResponse {
        academy_programs: row.get("academy_programs"),
        active_jobs: row.get("active_jobs"),
        cv_packages: row.get("cv_packages"),
        total_registrations: row.get("total_registrations"),
        total_cv_orders: row.get("total_cv_orders"),
        total_job_applications: row.get("total_job_applications"),
    }))
}

async fn search_jobs(
    State(state): State<Arc<AppState>>,
    Query(params): Query<JobSearchQuery>,
) -> Result<Json<Vec<JobItem>>, StatusCode> {
    let order_clause = match params.sort.as_deref() {
        Some("deadline") => "deadline ASC, id DESC",
        _ => "id DESC",
    };
    let sql = format!(
        "SELECT id, slug, title, company, location, region, work_type, work_mode, salary_range, DATE_FORMAT(deadline, '%Y-%m-%d') AS deadline, description, requirements, is_verified, source, external_apply_url
         FROM jobs WHERE status = 'active' ORDER BY {}",
        order_clause
    );
    let rows = sqlx::query(&sql)
        .fetch_all(&state.db)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let q = params.q.unwrap_or_default().to_lowercase();
    let region = params.region.unwrap_or_default().to_lowercase();
    let work_type = params.work_type.unwrap_or_default().to_lowercase();

    let mut results = Vec::new();
    for row in rows {
        let title: String = row.get("title");
        let company: String = row.get("company");
        let location: String = row.get("location");
        let row_region: String = row.get("region");
        let row_wtype: String = row.get("work_type");
        let description: String = row.get("description");

        if !q.is_empty()
            && !title.to_lowercase().contains(&q)
            && !company.to_lowercase().contains(&q)
            && !location.to_lowercase().contains(&q)
            && !description.to_lowercase().contains(&q)
        {
            continue;
        }
        if !region.is_empty() && region != "semua" && row_region.to_lowercase() != region {
            continue;
        }
        if !work_type.is_empty() && work_type != "semua" && row_wtype.to_lowercase() != work_type {
            continue;
        }

        let req_raw: String = row.try_get::<String, _>("requirements").unwrap_or_else(|_| "[]".to_string());
        let requirements: serde_json::Value = serde_json::from_str(&req_raw).unwrap_or(serde_json::json!([]));

        results.push(JobItem {
            id: row.get("id"),
            slug: row.get("slug"),
            title,
            company,
            location,
            region: row_region,
            work_type: row_wtype,
            work_mode: row.get("work_mode"),
            salary_range: row.get("salary_range"),
            deadline: row.get("deadline"),
            description,
            requirements,
            is_verified: row.get::<i8, _>("is_verified") != 0,
            source: row.try_get::<String, _>("source").unwrap_or_else(|_| "Talenika".to_string()),
            external_apply_url: row.try_get::<Option<String>, _>("external_apply_url").unwrap_or(None),
        });
    }

    Ok(Json(results))
}

async fn analyze_cv(Json(payload): Json<CvAnalyzeRequest>) -> Json<CvAnalyzeResponse> {
    let text = payload.cv_text.to_lowercase();
    let mut score: i32 = 25;

    let core_keywords = [
        ("pengalaman", "Bagian Pengalaman Kerja"),
        ("pendidikan", "Riwayat Pendidikan"),
        ("skill", "Daftar Keahlian / Skills"),
        ("excel", "Microsoft Excel / Pengolahan Data"),
        ("komunikasi", "Komunikasi & Koordinasi"),
        ("pencapaian", "Pencapaian Terukur"),
        ("%", "Metrik Angka / Persentase"),
        ("linkedin", "Tautan LinkedIn / Portofolio"),
    ];

    let mut matched = Vec::new();
    let mut missing = Vec::new();
    for (kw, label) in core_keywords {
        if text.contains(kw) {
            score += 8;
            matched.push(label.to_string());
        } else {
            missing.push(label.to_string());
        }
    }

    if let Some(role) = payload.target_role.as_deref() {
        let role_clean = role.trim().to_lowercase();
        if !role_clean.is_empty() && text.contains(&role_clean) {
            score += 10;
        }
    }

    let word_count = payload.cv_text.split_whitespace().count();
    let mut recommendations = Vec::new();
    if word_count < 40 {
        recommendations.push("Teks CV masih terlalu singkat. Jelaskan peran, tanggung jawab, dan hasil kerja secara spesifik.".to_string());
        score -= 10;
    }
    if text.contains("tinggi badan") || text.contains("berat badan") || text.contains("agama") {
        recommendations.push("Hapus data pribadi yang tidak relevan untuk ATS (seperti agama, tinggi/berat badan).".to_string());
        score -= 8;
    }
    if !text.contains('%') && text.chars().filter(|c| c.is_ascii_digit()).count() <= 4 {
        recommendations.push("Tambahkan angka pencapaian (misal: meningkatkan efisiensi 20% atau mengelola 50+ data harian).".to_string());
    }
    if missing.len() > 2 {
        recommendations.push("Lengkapi struktur standar ATS: Ringkasan Profil, Pengalaman Kerja, Pendidikan, dan Skills.".to_string());
    }
    if recommendations.is_empty() {
        recommendations.push("Struktur CV sudah cukup kuat untuk ATS. Pertajam kata kerja aktif agar makin menonjol di mata HR.".to_string());
    }

    let final_score = score.clamp(10, 98) as u8;
    let grade = if final_score >= 80 {
        "Siap Lolos ATS"
    } else if final_score >= 55 {
        "Perlu Optimasi"
    } else {
        "Rawan Gugur ATS"
    };

    Json(CvAnalyzeResponse {
        score: final_score,
        grade,
        matched_keywords: matched,
        missing_keywords: missing,
        recommendations,
    })
}

#[tokio::main]
async fn main() {
    let db_url = env::var("DATABASE_URL")
        .unwrap_or_else(|_| "mysql://tkuser:tkpass_remake@mysql:3306/temankarir_remake".to_string());

    let pool = MySqlPoolOptions::new()
        .max_connections(10)
        .connect_lazy(&db_url)
        .expect("Failed to create MySQL pool");

    let state = Arc::new(AppState { db: pool });

    let app = Router::new()
        .route("/api/rust/health", get(health))
        .route("/api/rust/stats", get(stats))
        .route("/api/rust/jobs/search", get(search_jobs))
        .route("/api/rust/cv/analyze", post(analyze_cv))
        .layer(CorsLayer::permissive())
        .with_state(state);

    let addr = SocketAddr::from(([0, 0, 0, 0], 8081));
    println!("TemanKarir Rust Engine listening on {addr}");
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
