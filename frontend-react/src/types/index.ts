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
}

export interface PlatformStats {
  academy_programs: number;
  active_jobs: number;
  cv_packages: number;
  total_registrations: number;
  total_cv_orders: number;
  total_job_applications: number;
}
