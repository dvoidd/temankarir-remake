export interface AcademyProgram {
  id: number;
  slug: string;
  title: string;
  category: 'intensif' | 'online' | 'roadshow' | 'personal' | 'rekaman';
  mode: string;
  schedule_label: string;
  price: number;
  original_price: number | null;
  price_note: string | null;
  summary: string;
  highlights: string[];
  is_featured: boolean;
  status: 'open' | 'soon' | 'closed';
}

export interface CvPackage {
  id: number;
  slug: string;
  name: string;
  price: number;
  original_price: number | null;
  turnaround: string;
  deliverables: string[];
  description: string;
  is_popular: boolean;
}

export interface CvAnalyzeResult {
  score: number;
  grade: string;
  matched_keywords: string[];
  missing_keywords: string[];
  recommendations: string[];
}

export interface JobItem {
  id: number;
  slug: string;
  title: string;
  company: string;
  location: string;
  region: string;
  work_type: string;
  work_mode: string;
  salary_range: string | null;
  deadline: string;
  description: string;
  requirements: string[];
  is_verified: boolean;
  source?: string;
  external_apply_url?: string | null;
  status?: 'active' | 'expired';
}

export interface PlatformStats {
  academy_programs: number;
  active_jobs: number;
  cv_packages: number;
  total_registrations: number;
  total_cv_orders: number;
  total_job_applications: number;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  name: string;
}

export interface AdminDashboardStats {
  academy_programs: number;
  academy_registrations: number;
  cv_packages: number;
  cv_orders: number;
  jobs_active: number;
  jobs_total: number;
  job_applications: number;
}

export interface AcademyRegistration {
  id: number;
  registration_code: string;
  program_id: number;
  program_title: string | null;
  full_name: string;
  email: string;
  whatsapp: string;
  city: string | null;
  package_type: string;
  notes: string | null;
  payment_status: 'pending' | 'paid' | 'cancelled';
  created_at: string;
}

export interface CvOrder {
  id: number;
  order_code: string;
  package_id: number;
  package_name: string | null;
  full_name: string;
  email: string;
  whatsapp: string;
  target_role: string;
  experience_level: string;
  current_cv_url: string | null;
  notes: string | null;
  ats_score_estimate: number | null;
  status: 'pending' | 'in_review' | 'completed';
  created_at: string;
}

export interface JobApplication {
  id: number;
  application_code: string;
  job_id: number;
  job_title: string | null;
  company: string | null;
  full_name: string;
  email: string;
  whatsapp: string;
  portfolio_url: string | null;
  cover_note: string | null;
  status: 'submitted' | 'shortlisted' | 'rejected';
  created_at: string;
}
