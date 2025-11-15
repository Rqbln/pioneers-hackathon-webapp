# Pizza Pipeline Documentation Index

Welcome to the Pizza Pipeline documentation! This index will help you navigate the various guides and references available.

## 📁 Documentation Structure

### Frontend Repository (`GCPU-hackathon-webapp`)

#### Main Documentation
- **[README.md](../README.md)** - Project overview, features, quick start guide
- **[STRUCTURE.md](../STRUCTURE.md)** - Project file structure

#### `/docs` Folder
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Frontend architecture, components, tech stack
- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - Development guide, setup, workflows, best practices
- **[API.md](./API.md)** - API integration guide, endpoints, error handling

### Backend Repository (`GCPU-hackathon-vertex`)

See the vertex repository for:
- Pipeline implementation
- Cloud Run job configuration
- Gemini 2.0 integration
- Weekly report generation
- Demo guide

## 🎯 Getting Started

### For Users
1. Start with [README.md](../README.md) - Understand what Pizza Pipeline is
2. Follow the Quick Start section to set up locally
3. Use the application!

### For Developers
1. Read [README.md](../README.md) - Project overview
2. Follow [DEVELOPMENT.md](./DEVELOPMENT.md) - Set up development environment
3. Review [ARCHITECTURE.md](./ARCHITECTURE.md) - Understand the codebase
4. Check [API.md](./API.md) - Learn the API integration

### For Demo/Presentation
1. See `GCPU-hackathon-vertex/DEMO_GUIDE.md` - Complete 10-minute demo script
2. Use test data from `GCPU-hackathon-vertex/scripts/generate_test_data.sh`

## 📖 Documentation by Topic

### Architecture & Design
- [Frontend Architecture](./ARCHITECTURE.md)
  - Technology stack
  - Component structure
  - State management
  - Performance optimizations

- [Backend Architecture](../../GCPU-hackathon-vertex/docs/ARCHITECTURE.md)
  - Pipeline design
  - Cloud Run jobs
  - Storage buckets
  - Auto-trigger system

### Development
- [Development Guide](./DEVELOPMENT.md)
  - Setup instructions
  - Common tasks
  - Code standards
  - Debugging tips

- [API Integration](./API.md)
  - Endpoints reference
  - Request/response formats
  - Error handling
  - Authentication (future)

### API Reference
- [API Routes](../../GCPU-hackathon-vertex/docs/API_ROUTES.md)
  - Backend endpoints
  - FastAPI implementation
  - Cloud Run deployment

- [Frontend API Client](./API.md)
  - Axios configuration
  - Error interceptors
  - Usage examples

### Features
- **Dashboard Page**: Overview of current week, key metrics
- **Recorder Page**: Audio recording interface
- **History Page**: Session list with emotion scores
- **Reports Page**: Weekly reports with highlights
- **Mental Weather Page**: Emotional timeline visualization

### Technical Details
- [Emotion Scoring](../../GCPU-hackathon-vertex/docs/EMOTION_SCORING.md)
  - Weather metaphor (0-100 scale)
  - Gemini 2.0 analysis
  - Scoring methodology

- [Upload Process](../../GCPU-hackathon-vertex/docs/UPLOAD_AUDIO.md)
  - Audio format conversion
  - GCS storage
  - Auto-trigger pipeline

- [Weekly Reports](../../GCPU-hackathon-vertex/docs/QUICKSTART.md)
  - Report generation
  - HTML/PDF export
  - Top 6 highlights selection

## 🎨 Design Philosophy

### Core Values
1. **Privacy First**: All data stays in user's GCP project
2. **Non-Medical**: Companion tool, not medical diagnosis
3. **Weather Metaphor**: Emotions as weather (easier to discuss)
4. **User Control**: Full ownership of audio and insights

### Weather Metaphor Scale
- ☀️ **80-100**: Sunny (thriving)
- ⛅ **60-79**: Partly cloudy (generally positive)
- ☁️ **40-59**: Cloudy (neutral, some challenges)
- 🌧️ **20-39**: Rainy (struggling)
- ⛈️ **0-19**: Stormy (severe difficulties)

## 🔧 Technical Stack

### Frontend
- **Framework**: React 18.2.0 with TypeScript
- **UI Library**: Material-UI (MUI) v7.3.4
- **Build Tool**: Vite 4.4.5
- **State**: Zustand 4.5.0
- **Routing**: React Router v6.21.2
- **HTTP**: Axios

### Backend
- **API**: FastAPI (Python 3.11)
- **AI**: Gemini 2.0 Flash
- **Speech**: Google Cloud Speech-to-Text v2
- **Platform**: Google Cloud Run
- **Storage**: Google Cloud Storage
- **Triggers**: Eventarc + Cloud Functions

## 📊 Data Flow

```
1. User records audio → Frontend (MediaRecorder API)
2. Upload to GCS → Backend API (/api/upload)
3. Auto-trigger → Cloud Function detects upload
4. Pipeline job → Cloud Run processes session
5. Gemini analysis → Emotion scoring + highlights
6. Weekly report → Generated on demand or scheduled
7. Display → Frontend fetches and shows data
```

## 🚀 Deployment

### Frontend
- Vite production build
- Static hosting (Vercel/Netlify recommended)
- Environment variables configured

### Backend
- Cloud Run service (API)
- Cloud Run job (pipeline)
- Cloud Function (auto-trigger)
- GCS buckets (audio-raw, analytics, reports)

See deployment scripts in vertex repository.

## 🧪 Testing

### Test Data
Use `GCPU-hackathon-vertex/scripts/generate_test_data.sh` to create:
- 16 sessions across 4 weeks
- Emotional progression (depression → thriving)
- Realistic therapy journey

### Manual Testing
See QA Checklist in [README.md](../README.md):
- Audio recording
- Session upload
- Report generation
- All 5 pages functional

## 🐛 Troubleshooting

### Common Issues
- **Audio not recording**: Check microphone permissions
- **Upload fails**: Verify backend URL in `.env`
- **Reports not loading**: Check GCP permissions
- **Pipeline errors**: See backend logs on Cloud Run

See detailed troubleshooting in:
- [Frontend README](../README.md#troubleshooting)
- [Backend System Status](../../GCPU-hackathon-vertex/docs/SYSTEM_STATUS.md)

## 🤝 Contributing

### Development Workflow
1. Create feature branch
2. Make changes following code standards
3. Test locally (manual + automated)
4. Commit with conventional commits
5. Open pull request

See [DEVELOPMENT.md](./DEVELOPMENT.md) for detailed guidelines.

### Code Standards
- TypeScript strict mode
- Functional components with hooks
- MUI styling (theme-based)
- Comprehensive error handling
- Accessibility (WCAG 2.1)

## 📝 License

MIT License - see LICENSE file for details.

## 🔗 Related Resources

### External Documentation
- [React Documentation](https://react.dev)
- [Material-UI (MUI)](https://mui.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Google Cloud Documentation](https://cloud.google.com/docs)

### Internal Links
- [Backend Repository](../../GCPU-hackathon-vertex/)
- [API Documentation](../../GCPU-hackathon-vertex/docs/API_ROUTES.md)
- [Demo Guide](../../GCPU-hackathon-vertex/DEMO_GUIDE.md)

## 📧 Support

For questions or issues:
1. Check existing documentation
2. Search GitHub issues
3. Open new issue with details

---

**Last Updated**: January 2025  
**Version**: 1.0.0  
**Status**: Production Ready
