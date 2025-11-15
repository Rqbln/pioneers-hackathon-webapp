# Pizza Pipeline Frontend Architecture

## Overview

Pizza Pipeline's frontend is a modern React application built with TypeScript, Material-UI, and Vite. It provides an intuitive interface for audio journaling with real-time emotion tracking and visualization.

## Technology Stack

### Core Framework
- **React 18.2.0**: Modern React with hooks and concurrent features
- **TypeScript 5.x**: Type-safe development
- **Vite 4.4.5**: Lightning-fast build tool and dev server

### UI & Styling
- **Material-UI (MUI) v7.3.4**: Comprehensive component library
- **@mui/icons-material**: Icon set
- **Custom theme**: Emotion-based color system matching weather metaphors

### State Management
- **Zustand 4.5.0**: Lightweight state management
- **Local storage**: Session persistence

### Routing & Navigation
- **React Router v6.21.2**: Declarative routing
- **React Router DOM**: Browser-specific routing components

### HTTP Client
- **Axios**: Promise-based HTTP client for API calls

### Audio Processing
- **MediaRecorder API**: Native browser audio recording
- **Web Audio API**: Audio visualization and playback

## Project Structure

```
web/
├── public/              # Static assets
├── src/
│   ├── main.tsx         # Application entry point
│   ├── App.tsx          # Root component with routing
│   ├── types.ts         # Global TypeScript interfaces
│   │
│   ├── api/             # API client layer
│   │   └── client.ts    # Axios instance with interceptors
│   │
│   ├── components/      # Reusable components
│   │   ├── Banner.tsx   # Non-medical disclaimer
│   │   ├── Navbar.tsx   # Main navigation
│   │   ├── ChatWindow.tsx
│   │   ├── ChatButton.tsx
│   │   └── pizza/       # Pizza Pipeline-specific components
│   │
│   ├── routes/          # Page components
│   │   ├── Dashboard.tsx      # Overview page
│   │   ├── Recorder.tsx       # Audio recording interface
│   │   ├── History.tsx        # Session list
│   │   ├── Report.tsx         # Weekly reports
│   │   └── MentalWeather.tsx  # Emotional timeline
│   │
│   ├── store/           # Zustand stores
│   │   └── sessionStore.ts    # Session state management
│   │
│   └── theme/           # MUI theme configuration
│       └── index.ts     # Custom theme with emotion colors
│
├── index.html           # HTML template
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Dependencies
```

## Key Components

### 1. App.tsx - Root Component

```typescript
- Sets up React Router with 5 main routes
- Provides MUI theme context
- Renders persistent Navbar and Banner
- Handles global layout
```

**Routes:**
- `/` → Dashboard
- `/recorder` → Recorder
- `/history` → History
- `/reports` → Report
- `/weather` → MentalWeather

### 2. Navbar Component

**Functionality:**
- Responsive navigation drawer
- Active route highlighting
- Hamburger menu for mobile
- Links to all main pages

**Navigation Items:**
- 🏠 Dashboard
- 🎤 Recorder
- 📅 History  
- 📊 Reports
- 🌦️ Mental Weather

### 3. Banner Component

**Purpose:**
- Display non-medical disclaimer
- Ensure users understand Pizza Pipeline's purpose
- Dismissible but persists across sessions

**Message:**
> "Pizza Pipeline is not a medical tool. It's a personal wellness companion. Always consult healthcare professionals for medical advice."

### 4. Dashboard Page

**Features:**
- Current week's emotional weather (large icon)
- Key metrics cards:
  - Total sessions count
  - Average sessions per day
  - Current week number
- Week-by-week weather history
- Quick navigation to other sections

**Data Sources:**
- Latest weekly report from API
- Aggregated session data
- Calculated metrics

### 5. Recorder Page

**Recording Workflow:**
1. Click "Start Recording" button
2. Browser requests microphone permission
3. MediaRecorder captures audio in WebM format
4. Real-time waveform visualization (optional)
5. Click "Stop Recording"
6. Preview recorded audio
7. Confirm and upload to server
8. Server converts to WAV 16kHz mono
9. Auto-trigger pipeline processes session

**Technical Details:**
- Uses `MediaRecorder API`
- Audio format: `audio/webm;codecs=opus`
- Sample rate: 48kHz (browser default)
- Converted to 16kHz mono server-side for STT

### 6. History Page

**Session List:**
- Chronological display (newest first)
- Each card shows:
  - Session date/time
  - Emotion weather icon + color
  - Transcription preview
- Click to expand full details

**Session Detail Modal:**
- Complete transcription
- Emotion analysis explanation
- Detected highlights/events
- Prosody features (pitch, energy)
- Weather score with color coding

**Filters:**
- By week (dropdown)
- By emotion range (slider)
- Search transcription text

### 7. Report Page

**Weekly Report Display:**
- Week selector (dropdown)
- Summary statistics:
  - Number of sessions
  - Average emotional weather
  - Weekly trend (↗️ improving, ↘️ declining)
- Top 6 highlights of the week
- Session-by-session breakdown
- Prosody averages

**Export Options:**
- Download as HTML
- Download as PDF (server-generated)
- Share link (if implemented)

**Null Handling:**
- Graceful fallbacks for missing data
- "N/A" for undefined prosody values
- Empty state for weeks with no sessions

### 8. Mental Weather Page

**Visualization:**
- Line chart showing emotional progression
- X-axis: Week numbers
- Y-axis: Emotion index (0-100)
- Color-coded sections:
  - 🟢 80-100: Sunny (green)
  - 🔵 60-79: Partly cloudy (blue)
  - 🟡 40-59: Cloudy (amber)
  - 🔴 20-39: Rainy (red)
  - 🟣 0-19: Stormy (purple)

**Interactive Features:**
- Hover to see exact scores
- Click week to jump to report
- Trend line overlay
- Zoom/pan for long-term data

## State Management

### Zustand Store (sessionStore.ts)

```typescript
interface SessionState {
  sessions: SessionItem[];
  currentSession: SessionItem | null;
  isRecording: boolean;
  setRecording: (recording: boolean) => void;
  addSession: (session: SessionItem) => void;
  setCurrentSession: (session: SessionItem | null) => void;
}
```

**Benefits:**
- No prop drilling
- Simple API (no actions/reducers)
- TypeScript support
- DevTools integration

### Local Storage Persistence

- Session IDs cached locally
- User preferences (theme, filters)
- Draft recordings (recovery)
- Last viewed week

## API Integration

### API Client (api/client.ts)

```typescript
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**Endpoints Used:**
- `GET /api/sessions` - List all sessions
- `POST /api/upload` - Upload audio file
- `GET /api/reports/{week}` - Get weekly report
- `GET /api/sessions/{id}` - Get session details
- `DELETE /api/sessions/{id}` - Delete session

**Error Handling:**
- Network errors → Retry with exponential backoff
- 401 Unauthorized → Redirect to login (future)
- 404 Not Found → Show empty state
- 500 Server Error → Display error message

## Theme & Styling

### Custom MUI Theme

**Emotion Color Palette:**
```typescript
const weatherColors = {
  sunny: '#4caf50',      // Green (80-100)
  partlyCloudy: '#2196f3', // Blue (60-79)
  cloudy: '#ff9800',     // Amber (40-59)
  rainy: '#f44336',      // Red (20-39)
  stormy: '#9c27b0',     // Purple (0-19)
};
```

**Typography:**
- Font family: 'Roboto', sans-serif
- Headings: Bold, larger sizes
- Body: Regular weight, 16px base

**Spacing:**
- Consistent 8px grid system
- Card padding: 16px
- Section margins: 24px

**Responsive Breakpoints:**
- xs: 0px (mobile)
- sm: 600px (tablet)
- md: 960px (small laptop)
- lg: 1280px (desktop)
- xl: 1920px (large screen)

## Performance Optimizations

### Code Splitting
- Route-based lazy loading
- Dynamic imports for heavy components
- Chunk optimization via Vite

### Memoization
- `React.memo()` for expensive renders
- `useMemo()` for computed values
- `useCallback()` for event handlers

### Asset Optimization
- SVG icons (small size)
- WebP images with fallbacks
- Lazy loading for images

### Caching Strategy
- API responses cached in Zustand
- Local storage for session metadata
- Service worker (future enhancement)

## Security Considerations

### HTTPS Only
- Production enforces HTTPS
- Secure cookies
- HSTS headers

### Input Sanitization
- XSS prevention via React's built-in escaping
- Content Security Policy headers
- No `dangerouslySetInnerHTML` usage

### API Security
- CORS whitelisting
- Rate limiting (backend)
- No sensitive data in localStorage

## Testing Strategy

### Unit Tests
- Component rendering
- State management logic
- Utility functions

### Integration Tests
- API integration
- Router navigation
- Form submissions

### E2E Tests (Future)
- Recording workflow
- Report generation
- Multi-week journey

## Build & Deployment

### Development
```bash
npm run dev  # Vite dev server with HMR
```

### Production Build
```bash
npm run build  # Optimized production bundle
npm run preview  # Preview production build locally
```

### Environment Variables
- `VITE_BACKEND_URL`: API endpoint
- `VITE_APP_VERSION`: App version number

### Deployment Targets
- Vercel (recommended for frontend)
- Netlify
- Firebase Hosting
- Static file server (Nginx, Apache)

## Browser Compatibility

**Minimum Requirements:**
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

**Key APIs Required:**
- MediaRecorder API
- Web Audio API
- localStorage
- Fetch API
- ES6+ JavaScript

## Future Enhancements

### Planned Features
- [ ] User authentication (OAuth 2.0)
- [ ] Multi-user support
- [ ] Mobile app (React Native)
- [ ] Offline mode with sync
- [ ] Voice commands
- [ ] Customizable themes
- [ ] Export to other formats (JSON, CSV)
- [ ] Social sharing (anonymous insights)

### Technical Debt
- [ ] Comprehensive test coverage
- [ ] Accessibility audit (WCAG 2.1 AA)
- [ ] Performance monitoring (Lighthouse CI)
- [ ] Error tracking (Sentry integration)
- [ ] Analytics (privacy-respecting)

## Contributing

See main README for contribution guidelines.

## License

MIT License - see LICENSE file for details.
