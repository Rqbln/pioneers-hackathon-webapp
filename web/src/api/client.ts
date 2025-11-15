import type {
  HealthResponse,
  ConfigResponse,
  SignUploadRequest,
  SignUploadResponse,
  IngestFinishRequest,
  IngestFinishResponse,
  WeeksResponse,
  SessionsResponse,
  SessionDetailResponse,
  WeeklyReportResponse,
  SignedUrlResponse,
  ReportsHistoryResponse,
  TrendsResponse,
  RunWeekRequest,
  RunWeekResponse,
  PipelineStatusResponse,
  PipelineLogsRequest,
  PipelineLogsResponse,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'https://mj-api-34701717619.europe-west1.run.app';

console.log('API Client initialized with URL:', API_URL);

async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  console.log('API Request:', { url, method: options?.method || 'GET' });
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });
    
    console.log('API Response:', { url, status: response.status, ok: response.ok });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error (${response.status}): ${error}`);
    }
    return response.json();
  } catch (error) {
    console.error('API Fetch error:', { url, error });
    throw error;
  }
}

export async function getHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>('/health');
}

export async function getConfig(): Promise<ConfigResponse> {
  return apiFetch<ConfigResponse>('/config');
}

export async function signUpload(request: SignUploadRequest): Promise<SignUploadResponse> {
  return apiFetch<SignUploadResponse>('/v1/sign-upload', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function uploadToGCS(signedUrl: string, file: File, contentType?: string): Promise<void> {
  const response = await fetch(signedUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': contentType || file.type },
  });
  if (!response.ok) {
    throw new Error(`GCS Upload failed: ${response.statusText}`);
  }
}

export async function ingestFinish(request: IngestFinishRequest): Promise<IngestFinishResponse> {
  return apiFetch<IngestFinishResponse>('/v1/ingest/finish', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function uploadAndProcessSession(file: File, week: string, sessionId: string): Promise<IngestFinishResponse> {
  // Convert webm to wav for better compatibility
  const contentType = file.type.includes('webm') ? 'audio/wav' : file.type;
  
  const { upload_url } = await signUpload({ 
    week, 
    session_id: sessionId, 
    content_type: contentType 
  });
  
  // Use the same content-type for upload that was requested in the signed URL
  await uploadToGCS(upload_url, file, contentType);
  return ingestFinish({ week, session_id: sessionId });
}

export async function getWeeks(): Promise<WeeksResponse> {
  return apiFetch<WeeksResponse>('/v1/weeks');
}

export async function getSessions(week: string): Promise<SessionsResponse> {
  const response = await apiFetch<any>(`/v1/weeks/${encodeURIComponent(week)}/sessions`);
  
  // Transform API response format to match frontend types
  return {
    week: response.week,
    total: response.total,
    sessions: response.sessions.map((session: any) => ({
      session_id: session.session_id,
      created_at: session.created_at || new Date().toISOString(), // Fallback if missing
      has_transcript: session.artifacts?.transcript || false,
      has_prosody: session.artifacts?.prosody || false,
      has_nlu: session.artifacts?.nlu || false,
    }))
  };
}

export async function getSessionDetail(week: string, sessionId: string): Promise<SessionDetailResponse> {
  return apiFetch<SessionDetailResponse>(`/v1/weeks/${encodeURIComponent(week)}/sessions/${encodeURIComponent(sessionId)}`);
}

export async function getWeeklyReport(week: string): Promise<WeeklyReportResponse> {
  return apiFetch<WeeklyReportResponse>(`/v1/weeks/${encodeURIComponent(week)}/report`);
}

export async function getReportPdfUrl(week: string): Promise<SignedUrlResponse> {
  return apiFetch<SignedUrlResponse>(`/v1/weeks/${encodeURIComponent(week)}/report/signed`);
}

export function downloadReportPdf(week: string): void {
  window.open(`${API_URL}/v1/weeks/${encodeURIComponent(week)}/report/pdf`, '_blank');
}

export async function getReportsHistory(): Promise<ReportsHistoryResponse> {
  return apiFetch<ReportsHistoryResponse>('/v1/reports/history');
}

export async function getTrends(weeks: number = 4): Promise<TrendsResponse> {
  return apiFetch<TrendsResponse>(`/v1/reports/trends?weeks=${weeks}`);
}

export async function runWeek(request: RunWeekRequest): Promise<RunWeekResponse> {
  return apiFetch<RunWeekResponse>('/v1/run-week', { method: 'POST', body: JSON.stringify(request) });
}

export async function getPipelineStatus(executionId: string): Promise<PipelineStatusResponse> {
  return apiFetch<PipelineStatusResponse>(`/v1/pipeline/status/${encodeURIComponent(executionId)}`);
}

export async function getPipelineLogs(request: PipelineLogsRequest): Promise<PipelineLogsResponse> {
  return apiFetch<PipelineLogsResponse>('/v1/pipeline/logs', { method: 'POST', body: JSON.stringify(request) });
}

export async function getUploads(_userId: string): Promise<any> {
  const week = getWeekNumber(new Date());
  return getSessions(week);
}

export async function listChatSessions(_userId: string): Promise<any> {
  return [];
}

export async function getChatMessages(_sessionId: number): Promise<any> {
  return [];
}

export async function postChatMessage(_sessionId: number, sender: string, content: string, _done: boolean): Promise<any> {
  return { user_message: { sender, content }, assistant_message: null };
}

export async function createChatSession(_userId: string, _title?: string, _allowInterrupt = true): Promise<any> {
  return { id: 1, user_id: _userId, title: _title || 'New Chat', created_at: new Date().toISOString(), allow_interrupt: _allowInterrupt };
}

export async function uploadRecording(file: File, _userId: string): Promise<any> {
  const week = getWeekNumber(new Date());
  const sessionId = `session_${Date.now()}`;
  
  console.log('uploadRecording called:', {
    file: { name: file.name, size: file.size, type: file.type },
    week,
    sessionId,
    apiUrl: API_URL
  });
  
  try {
    return await uploadAndProcessSession(file, week, sessionId);
  } catch (error) {
    console.error('uploadAndProcessSession failed:', error);
    throw error;
  }
}

export async function purgeWeek(_userId: string, week: string): Promise<{ deleted: number; message: string }> {
  return apiFetch<{ deleted: number; message: string }>(`/v1/weeks/${encodeURIComponent(week)}`, {
    method: 'DELETE',
  });
}

export async function getAnalytics(_userId: string, _period = 'monthly'): Promise<any> {
  return { windows: [] };
}

export function getWeekNumber(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${weekNo.toString().padStart(2, '0')}`;
}
