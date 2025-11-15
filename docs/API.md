# Pizza Pipeline API Integration Guide

## Overview

This guide describes how the Pizza Pipeline frontend communicates with the backend API. All API communication is handled through a centralized Axios client in `src/api/client.ts`.

## API Configuration

### Base URL

The API base URL is configured via environment variable:

```env
VITE_BACKEND_URL=https://mj-api-s3zoz35dia-ew.a.run.app
```

**Development:**
```env
VITE_BACKEND_URL=http://localhost:8000
```

### Axios Client Setup

```typescript
// src/api/client.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (for auth, logging, etc.)
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor (for error handling)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized (logout, redirect to login)
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## API Endpoints

### 1. Health Check

**Endpoint:** `GET /health`

**Purpose:** Verify API is running

**Request:**
```typescript
const checkHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};
```

**Response:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2025-01-15T10:30:00Z"
}
```

---

### 2. Upload Audio Session

**Endpoint:** `POST /api/upload`

**Purpose:** Upload recorded audio file to trigger processing

**Request:**
```typescript
interface UploadParams {
  audioBlob: Blob;
  timestamp?: string;
}

const uploadSession = async ({ audioBlob, timestamp }: UploadParams) => {
  const formData = new FormData();
  formData.append('file', audioBlob, `session_${Date.now()}.webm`);
  
  if (timestamp) {
    formData.append('timestamp', timestamp);
  }
  
  const response = await apiClient.post('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 120000, // 2 minutes for large files
  });
  
  return response.data;
};
```

**Response:**
```json
{
  "session_id": "sessions/2025-W03/session_20250115_103000.json",
  "audio_url": "gs://pz-audio-raw-build-unicorn25par-4813/sessions/2025-W03/session_20250115_103000.wav",
  "status": "uploaded",
  "message": "Audio uploaded successfully. Pipeline will process automatically."
}
```

**Error Responses:**
```json
// 400 Bad Request
{
  "error": "Invalid file format. Only audio files are accepted.",
  "code": "INVALID_FORMAT"
}

// 413 Payload Too Large
{
  "error": "File size exceeds 50MB limit.",
  "code": "FILE_TOO_LARGE"
}

// 500 Server Error
{
  "error": "Failed to upload file to storage.",
  "code": "UPLOAD_FAILED",
  "details": "GCS error: ..."
}
```

---

### 3. List Sessions

**Endpoint:** `GET /api/sessions`

**Purpose:** Retrieve all user sessions

**Request:**
```typescript
interface SessionListParams {
  week?: string;      // Filter by week (e.g., "2025-W03")
  limit?: number;     // Max sessions to return
  offset?: number;    // Pagination offset
}

const listSessions = async (params?: SessionListParams) => {
  const response = await apiClient.get('/api/sessions', { params });
  return response.data;
};
```

**Response:**
```json
{
  "sessions": [
    {
      "session_id": "sessions/2025-W03/session_20250115_103000.json",
      "week": "2025-W03",
      "timestamp": "2025-01-15T10:30:00Z",
      "transcription": "Today I felt much better. The therapy session helped...",
      "emotion_index": 72,
      "weather_icon": "☀️",
      "prosody_features": {
        "average_pitch": 180.5,
        "pitch_variance": 25.3,
        "average_energy": 0.65,
        "speaking_rate": 3.2
      }
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 20
}
```

---

### 4. Get Session Details

**Endpoint:** `GET /api/sessions/{session_id}`

**Purpose:** Retrieve full details for a specific session

**Request:**
```typescript
const getSessionDetails = async (sessionId: string) => {
  const encodedId = encodeURIComponent(sessionId);
  const response = await apiClient.get(`/api/sessions/${encodedId}`);
  return response.data;
};
```

**Response:**
```json
{
  "session_id": "sessions/2025-W03/session_20250115_103000.json",
  "week": "2025-W03",
  "timestamp": "2025-01-15T10:30:00Z",
  "audio_url": "https://storage.googleapis.com/pz-audio-raw-build-unicorn25par-4813/sessions/2025-W03/session_20250115_103000.wav",
  "transcription": "Full transcription text here...",
  "emotion_analysis": {
    "emotion_index": 72,
    "explanation": "The session shows positive emotional state...",
    "weather_metaphor": "Partly cloudy - generally positive with some concerns"
  },
  "events_emotions": [
    {
      "event": "Therapy session",
      "emotion": "Relief",
      "timestamp": "2025-01-15T10:32:15Z"
    }
  ],
  "prosody_features": {
    "average_pitch": 180.5,
    "pitch_variance": 25.3,
    "average_energy": 0.65,
    "energy_variance": 0.12,
    "speaking_rate": 3.2,
    "pause_count": 8
  }
}
```

---

### 5. Delete Session

**Endpoint:** `DELETE /api/sessions/{session_id}`

**Purpose:** Delete a session and its associated data

**Request:**
```typescript
const deleteSession = async (sessionId: string) => {
  const encodedId = encodeURIComponent(sessionId);
  const response = await apiClient.delete(`/api/sessions/${encodedId}`);
  return response.data;
};
```

**Response:**
```json
{
  "message": "Session deleted successfully",
  "session_id": "sessions/2025-W03/session_20250115_103000.json"
}
```

---

### 6. Get Weekly Report

**Endpoint:** `GET /api/reports/{week}`

**Purpose:** Retrieve generated weekly report

**Request:**
```typescript
const getWeeklyReport = async (week: string) => {
  const response = await apiClient.get(`/api/reports/${week}`);
  return response.data;
};
```

**Response:**
```json
{
  "week": "2025-W03",
  "period": "January 15 - January 21, 2025",
  "summary": {
    "total_sessions": 5,
    "average_emotion_index": 68,
    "trend": "improving",
    "weather_summary": "Mostly sunny with occasional clouds"
  },
  "highlights": [
    {
      "event": "Started new therapy approach",
      "emotion": "Hopeful",
      "date": "2025-01-16"
    },
    {
      "event": "Reconnected with old friend",
      "emotion": "Joyful",
      "date": "2025-01-18"
    }
  ],
  "sessions": [
    {
      "session_id": "sessions/2025-W03/session_20250115_103000.json",
      "timestamp": "2025-01-15T10:30:00Z",
      "emotion_index": 72,
      "summary": "Positive session discussing therapy progress"
    }
  ],
  "prosody_averages": {
    "average_pitch": 175.2,
    "average_energy": 0.68,
    "speaking_rate": 3.1
  },
  "report_urls": {
    "html": "https://storage.googleapis.com/pz-reports-build-unicorn25par-4813/2025-W03/weekly_report.html",
    "pdf": "https://storage.googleapis.com/pz-reports-build-unicorn25par-4813/2025-W03/weekly_report.pdf"
  }
}
```

---

### 7. List Available Reports

**Endpoint:** `GET /api/reports`

**Purpose:** Get list of all generated weekly reports

**Request:**
```typescript
const listReports = async () => {
  const response = await apiClient.get('/api/reports');
  return response.data;
};
```

**Response:**
```json
{
  "reports": [
    {
      "week": "2025-W03",
      "period": "January 15 - January 21, 2025",
      "session_count": 5,
      "average_emotion": 68,
      "trend": "improving"
    },
    {
      "week": "2025-W02",
      "period": "January 8 - January 14, 2025",
      "session_count": 4,
      "average_emotion": 52,
      "trend": "stable"
    }
  ],
  "total": 12
}
```

---

### 8. Trigger Pipeline

**Endpoint:** `POST /api/pipeline/trigger`

**Purpose:** Manually trigger weekly pipeline for a specific week

**Request:**
```typescript
interface TriggerPipelineParams {
  week: string;  // e.g., "2025-W03"
  force?: boolean;  // Re-run even if report exists
}

const triggerPipeline = async ({ week, force }: TriggerPipelineParams) => {
  const response = await apiClient.post('/api/pipeline/trigger', {
    week,
    force: force || false,
  });
  return response.data;
};
```

**Response:**
```json
{
  "status": "triggered",
  "week": "2025-W03",
  "job_id": "pipeline-2025-w03-20250115-103045",
  "message": "Pipeline started successfully",
  "estimated_completion": "2025-01-15T10:35:00Z"
}
```

---

## Frontend API Integration

### Using the API Client

**Example: Upload Audio in Recorder Component**

```typescript
// src/routes/Recorder.tsx
import { apiClient } from '../api/client';

const Recorder: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!audioBlob) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, `session_${Date.now()}.webm`);

      const response = await apiClient.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('Upload successful:', response.data);
      // Show success message, redirect to history, etc.
      
    } catch (error) {
      console.error('Upload failed:', error);
      // Show error message to user
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {/* Recording UI */}
      <Button onClick={handleUpload} disabled={!audioBlob || uploading}>
        {uploading ? 'Uploading...' : 'Upload Session'}
      </Button>
    </div>
  );
};
```

**Example: Fetch Sessions in History Component**

```typescript
// src/routes/History.tsx
import { apiClient } from '../api/client';
import { SessionItem } from '../types';

const History: React.FC = () => {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/api/sessions');
        setSessions(response.data.sessions);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error.message}</Alert>;

  return (
    <div>
      {sessions.map((session) => (
        <SessionCard key={session.session_id} session={session} />
      ))}
    </div>
  );
};
```

**Example: Get Weekly Report**

```typescript
// src/routes/Report.tsx
import { apiClient } from '../api/client';
import { WeeklyReport } from '../types';

const Report: React.FC = () => {
  const [selectedWeek, setSelectedWeek] = useState('2025-W03');
  const [report, setReport] = useState<WeeklyReport | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await apiClient.get(`/api/reports/${selectedWeek}`);
        setReport(response.data);
      } catch (err) {
        console.error('Failed to fetch report:', err);
        setReport(null);
      }
    };

    if (selectedWeek) {
      fetchReport();
    }
  }, [selectedWeek]);

  return (
    <div>
      <WeekSelector value={selectedWeek} onChange={setSelectedWeek} />
      {report && <ReportDisplay report={report} />}
    </div>
  );
};
```

## Error Handling

### Error Types

```typescript
interface ApiError {
  error: string;
  code: string;
  details?: string;
  status: number;
}
```

### Global Error Handler

```typescript
// src/api/client.ts
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError: ApiError = {
      error: error.response?.data?.error || 'Unknown error',
      code: error.response?.data?.code || 'UNKNOWN',
      details: error.response?.data?.details,
      status: error.response?.status || 500,
    };

    // Log to monitoring service
    if (apiError.status >= 500) {
      console.error('Server error:', apiError);
      // Send to error tracking (e.g., Sentry)
    }

    // User-friendly error messages
    const userMessage = getUserFriendlyMessage(apiError);
    
    // Show toast notification
    showErrorToast(userMessage);

    return Promise.reject(apiError);
  }
);

function getUserFriendlyMessage(error: ApiError): string {
  switch (error.code) {
    case 'INVALID_FORMAT':
      return 'Please upload a valid audio file.';
    case 'FILE_TOO_LARGE':
      return 'File is too large. Maximum size is 50MB.';
    case 'SESSION_NOT_FOUND':
      return 'Session not found. It may have been deleted.';
    case 'PIPELINE_FAILED':
      return 'Processing failed. Please try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
```

## Rate Limiting

The API implements rate limiting:
- **Anonymous users**: 100 requests/hour
- **Authenticated users**: 1000 requests/hour

**Rate limit headers:**
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 995
X-RateLimit-Reset: 1642252800
```

**Handle rate limits:**
```typescript
apiClient.interceptors.response.use(
  (response) => {
    // Log remaining requests
    const remaining = response.headers['x-ratelimit-remaining'];
    if (remaining && parseInt(remaining) < 10) {
      console.warn('API rate limit nearly reached:', remaining);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 429) {
      const resetTime = error.response.headers['x-ratelimit-reset'];
      const resetDate = new Date(parseInt(resetTime) * 1000);
      
      showErrorToast(`Rate limit exceeded. Try again after ${resetDate.toLocaleTimeString()}`);
    }
    return Promise.reject(error);
  }
);
```

## CORS Configuration

The backend must allow frontend origin:

```python
# Backend CORS settings
ALLOWED_ORIGINS = [
    "http://localhost:5173",  # Vite dev server
    "http://localhost:3000",  # Alternative port
    "https://pizza-pipeline.app",  # Production domain
]
```

## Authentication (Future)

When authentication is implemented:

```typescript
// Login
const login = async (email: string, password: string) => {
  const response = await apiClient.post('/auth/login', { email, password });
  const { token, user } = response.data;
  
  localStorage.setItem('auth_token', token);
  localStorage.setItem('user', JSON.stringify(user));
  
  return { token, user };
};

// Logout
const logout = () => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
  window.location.href = '/login';
};

// Check if authenticated
const isAuthenticated = () => {
  return !!localStorage.getItem('auth_token');
};
```

## WebSocket (Future Enhancement)

For real-time pipeline status updates:

```typescript
import { io } from 'socket.io-client';

const socket = io(import.meta.env.VITE_BACKEND_URL);

socket.on('pipeline:progress', (data) => {
  console.log('Pipeline progress:', data);
  // Update UI with progress bar
});

socket.on('pipeline:complete', (data) => {
  console.log('Pipeline complete:', data);
  // Refresh session list or report
});
```

## Testing API Integration

### Mock API for Development

```typescript
// src/api/mock.ts
export const mockApi = {
  async uploadSession() {
    await delay(1000);
    return { session_id: 'mock-session-123', status: 'uploaded' };
  },
  
  async listSessions() {
    await delay(500);
    return { sessions: mockSessions, total: mockSessions.length };
  },
};

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

### Integration Tests

```typescript
// src/api/__tests__/client.test.ts
import { apiClient } from '../client';
import MockAdapter from 'axios-mock-adapter';

const mock = new MockAdapter(apiClient);

describe('API Client', () => {
  afterEach(() => {
    mock.reset();
  });

  it('should fetch sessions successfully', async () => {
    const mockData = { sessions: [], total: 0 };
    mock.onGet('/api/sessions').reply(200, mockData);

    const response = await apiClient.get('/api/sessions');
    expect(response.data).toEqual(mockData);
  });

  it('should handle 404 errors', async () => {
    mock.onGet('/api/sessions/invalid').reply(404, {
      error: 'Not found',
      code: 'NOT_FOUND',
    });

    await expect(apiClient.get('/api/sessions/invalid')).rejects.toThrow();
  });
});
```

## Related Documentation

- [Backend API Routes](/GCPU-hackathon-vertex/docs/API_ROUTES.md)
- [Frontend Architecture](./ARCHITECTURE.md)
- [Development Guide](./DEVELOPMENT.md)

---

For backend API implementation details, see the vertex repository documentation.
