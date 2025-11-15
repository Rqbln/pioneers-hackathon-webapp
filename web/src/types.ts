export interface RecordingItem {
  id: string;
  date: string; // ISO string
  durationSec: number;
  blobURL: string;
  status: 'Pending' | 'Uploading...' | 'Uploaded' | 'Error';
  filename?: string;
}

export interface UploadResponse {
  status: string;
  gcs_paths: {
    webm: string;
    wav: string;
  };
}

export interface ServerItem {
  name: string;
  ts_iso: string;
  gs_uri: string;
  size?: number;
}

export interface WeeklyReport {
  week: string;
  indice: number; // 0-100
  highlights: string[];
  themes: string[];
}

export interface HealthResponse {
  ok: boolean;
  status?: string;
  timestamp?: string;
  service?: string;
}

// Chat types
export interface ChatSession {
  id: number;
  user_id: string;
  title: string;
  created_at: string;
  allow_interrupt: boolean;
}

export interface ChatMessage {
  id: number;
  session_id: number;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface AnalyticsWindow {
  start: string;
  end: string;
  index: number | null;
  weather: string;
}

// ==================== API TYPES ====================

// Config
export interface ConfigResponse {
  project_id: string;
  region: string;
  buckets: {
    raw: string;
    analytics: string;
    reports: string;
  };
  gemini_model: string;
  location: string;
}

// Upload & Ingestion
export interface SignUploadRequest {
  week: string;
  session_id: string;
  content_type: string;
}

export interface SignUploadResponse {
  upload_url: string;
  object_path: string;
  bucket: string;
  expires_in_seconds: number;
}

export interface IngestFinishRequest {
  week: string;
  session_id: string;
}

export interface IngestFinishResponse {
  session_id: string;
  week: string;
  artifacts: {
    transcript: string;
    prosody: string;
    nlu: string;
    audio_uri: string;
  };
}

// Sessions & Weeks
export interface WeeksResponse {
  weeks: string[];
  total: number;
}

export interface SessionItem {
  session_id: string;
  created_at: string;
  has_transcript: boolean;
  has_prosody: boolean;
  has_nlu: boolean;
  emotion_index?: number;
}

export interface SessionsResponse {
  week: string;
  sessions: SessionItem[];
  total: number;
}

export interface TranscriptData {
  transcript: string;
  words?: Array<{
    word: string;
    start_time: number;
    end_time: number;
  }>;
}

export interface ProsodyData {
  pitch_mean: number;
  pitch_std: number;
  energy_mean: number;
  pause_count: number;
}

export interface NLUData {
  events: string[];
  emotions: Record<string, number>;
  sentiment: string;
  themes: string[];
  emotion_index?: number;
}

export interface SessionDetailResponse {
  week: string;
  session_id: string;
  transcript?: TranscriptData;
  prosody?: ProsodyData;
  nlu?: NLUData;
}

// Reports
export interface SessionSummary {
  session_id: string;
  emotion_index: number;
  events: string[];
  emotions: Record<string, number>;
}

export interface WeeklyReportResponse {
  week: string;
  user_tz: string;
  sessions: number;
  sessions_count?: number;  // New field from pipeline
  emotion_index: number;
  trend: 'up' | 'down' | 'neutral';
  highlights: string[];
  prosody_summary: {
    pitch_mean: number;
    energy_mean: number;
    pause_rate: number;
  };
  themes?: string[];
  session_summaries?: SessionSummary[];
}

export interface SignedUrlResponse {
  week: string;
  signed_url: string;
  expires_in_seconds: number;
}

export interface ReportHistoryItem {
  week: string;
  created_at: string;
  emotion_index: number;
  num_sessions: number;
}

export interface ReportsHistoryResponse {
  reports: ReportHistoryItem[];
  total: number;
}

export interface TrendItem {
  week: string;
  emotion_index: number;
  num_sessions: number;
}

export interface TrendsResponse {
  trends: TrendItem[];
  average_index: number;
  trend_direction: 'up' | 'down' | 'neutral';
}

// Orchestration
export interface RunWeekRequest {
  week: string;
}

export interface RunWeekResponse {
  message: string;
  week: string;
  execution_id: string;
  status: string;
}

export interface PipelineStatusResponse {
  execution_id: string;
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';
  started_at: string;
  completed_at?: string;
  exit_code?: number;
}

export interface LogEntry {
  timestamp: string;
  severity: string;
  message: string;
}

export interface PipelineLogsRequest {
  week: string;
  limit?: number;
}

export interface PipelineLogsResponse {
  logs: LogEntry[];
  total: number;
}

