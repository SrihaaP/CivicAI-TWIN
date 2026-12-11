export type UserRole = 'citizen' | 'municipal_authority' | 'government_official' | 'admin';

export type ComplaintStatus =
  | 'pending_ai'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'rejected'
  | 'duplicate';

export type ComplaintPriority = 'low' | 'medium' | 'high' | 'critical';

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  department_id?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
  contact_email?: string;
}

export interface SubProblem {
  id: number;
  title: string;
  description?: string;
  detected_department_id?: number;
  confidence_score: number;
  priority: ComplaintPriority;
  status: ComplaintStatus;
}

export interface Complaint {
  id: number;
  tracking_id: string;
  title: string;
  description: string;
  citizen_id: number;
  department_id?: number;
  engineer_id?: number;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  category?: string;
  latitude: number;
  longitude: number;
  address?: string;
  ward?: string;
  media_urls: string[];
  voice_recording_url?: string;
  voice_transcript?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  sub_problems?: SubProblem[];
}

export interface AIAnalysisResult {
  complaint_id: number;
  categories: string[];
  confidence_score: number;
  is_fake: boolean;
  fake_probability: number;
  is_duplicate: boolean;
  duplicate_probability: number;
  duplicate_complaint_id?: number;
  suggested_priority: string;
  suggested_department_id?: number;
  suggested_department_name?: string;
  risk_score: number;
  reasoning: string;
  sub_problems: Array<{
    title: string;
    description: string;
    suggested_department_code: string;
    priority: string;
    confidence: number;
  }>;
}

export interface InfrastructureNode {
  id: number;
  asset_id: string;
  name: string;
  type: string;
  status: 'operational' | 'degraded' | 'critical' | 'under_maintenance';
  ward?: string;
  health_score: number;
  risk_factor: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  estimated_population_impact: number;
}

export interface CityAnalytics {
  summary: {
    total_complaints: number;
    resolved_complaints: number;
    in_progress: number;
    duplicates_filtered: number;
    fakes_blocked: number;
    critical_cases: number;
    resolution_rate_pct: number;
    ai_triage_accuracy_pct: number;
    avg_resolution_hours: number;
  };
  department_performance: Array<{
    id: number;
    name: string;
    code: string;
    total_assigned: number;
    resolved: number;
    pending: number;
  }>;
}
