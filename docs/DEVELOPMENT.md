# Pizza Pipeline Development Guide

## Getting Started

This guide will help you set up your development environment and start contributing to Pizza Pipeline's frontend.

## Prerequisites

### Required Software
- **Node.js**: v18.x or v20.x (LTS recommended)
- **npm**: v9.x or higher (comes with Node.js)
- **Git**: Latest version
- **Code Editor**: VS Code recommended

### Recommended VS Code Extensions
- ESLint
- Prettier - Code formatter
- TypeScript Vue Plugin (Volar)
- Material Icon Theme
- GitLens

## Initial Setup

### 1. Clone Repository

```bash
git clone https://github.com/YOUR_ORG/GCPU-hackathon.git
cd GCPU-hackathon/GCPU-hackathon-webapp
```

### 2. Install Dependencies

```bash
cd web
npm install
```

This will install all required packages listed in `package.json`:
- React & React DOM
- Material-UI components
- TypeScript
- Vite
- Zustand
- Axios
- React Router

### 3. Configure Environment

Create `.env` file in `web/` directory:

```bash
# Backend API URL
VITE_BACKEND_URL=http://localhost:8000

# Optional: Enable debug mode
VITE_DEBUG=true

# Optional: App version
VITE_APP_VERSION=1.0.0
```

**For development with production API:**
```bash
VITE_BACKEND_URL=https://mj-api-s3zoz35dia-ew.a.run.app
```

### 4. Start Development Server

```bash
npm run dev
```

This starts Vite dev server at `http://localhost:5173` (or next available port).

**Features:**
- ⚡️ Hot Module Replacement (HMR)
- 🔍 TypeScript type checking
- 🎨 CSS preprocessing
- 📦 Auto dependency installation

## Project Commands

### Development
```bash
npm run dev          # Start dev server with HMR
npm run dev:host     # Expose on network (for mobile testing)
```

### Building
```bash
npm run build        # Production build (dist/ folder)
npm run preview      # Preview production build locally
```

### Code Quality
```bash
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors automatically
npm run type-check   # TypeScript type checking
npm run format       # Format code with Prettier
```

### Testing (when implemented)
```bash
npm run test         # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:ui      # Open Vitest UI
npm run test:coverage # Generate coverage report
```

## Development Workflow

### 1. Create Feature Branch

```bash
git checkout -b feature/your-feature-name
```

**Branch naming conventions:**
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation
- `refactor/` - Code refactoring
- `test/` - Test additions/updates

### 2. Make Changes

**File structure for new features:**
```
src/
├── components/
│   └── YourComponent/
│       ├── index.tsx        # Component logic
│       ├── styles.ts        # MUI styled components
│       └── types.ts         # Component-specific types
│
├── routes/
│   └── YourPage.tsx         # New page component
│
├── store/
│   └── yourStore.ts         # Zustand store
│
└── types.ts                 # Update global types
```

### 3. Follow Code Standards

**TypeScript:**
```typescript
// ✅ Good: Explicit types
interface SessionCardProps {
  session: SessionItem;
  onClick: (id: string) => void;
}

// ❌ Bad: Implicit any
function handleClick(data) { ... }
```

**React Components:**
```typescript
// ✅ Good: Functional components with TypeScript
export const SessionCard: React.FC<SessionCardProps> = ({ session, onClick }) => {
  // Component logic
};

// ❌ Bad: Class components (avoid unless necessary)
class SessionCard extends React.Component { ... }
```

**Hooks:**
```typescript
// ✅ Good: Custom hooks with use prefix
function useSessionData(sessionId: string) {
  const [data, setData] = useState<SessionItem | null>(null);
  // Hook logic
  return data;
}

// ❌ Bad: Missing use prefix
function getSessionData() { ... }
```

### 4. Test Locally

**Manual Testing Checklist:**
- [ ] Component renders correctly
- [ ] Responsive on mobile/tablet/desktop
- [ ] Handles loading states
- [ ] Handles error states
- [ ] Handles empty states
- [ ] Keyboard navigation works
- [ ] Screen reader compatible

**Testing Tools:**
- Chrome DevTools (responsive mode)
- React DevTools extension
- Network tab (API calls)
- Console (no errors/warnings)

### 5. Commit Changes

```bash
git add .
git commit -m "feat: add session export functionality"
```

**Commit message format:**
```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Formatting
- `refactor:` - Code restructuring
- `test:` - Adding tests
- `chore:` - Maintenance

**Examples:**
```bash
git commit -m "feat(recorder): add audio visualization"
git commit -m "fix(dashboard): correct emotion score calculation"
git commit -m "docs(readme): update setup instructions"
```

### 6. Push & Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create PR on GitHub with:
- Clear title and description
- Link to related issue
- Screenshots (for UI changes)
- Testing notes

## Common Development Tasks

### Adding a New Page

1. Create component in `src/routes/`:
```typescript
// src/routes/NewPage.tsx
import React from 'react';
import { Container, Typography } from '@mui/material';

export const NewPage: React.FC = () => {
  return (
    <Container>
      <Typography variant="h4">New Page</Typography>
    </Container>
  );
};
```

2. Add route in `App.tsx`:
```typescript
import { NewPage } from './routes/NewPage';

function App() {
  return (
    <Routes>
      {/* ... existing routes */}
      <Route path="/new" element={<NewPage />} />
    </Routes>
  );
}
```

3. Add navigation in `Navbar.tsx`:
```typescript
const menuItems = [
  // ... existing items
  { text: 'New Page', path: '/new', icon: <NewIcon /> },
];
```

### Adding a New API Endpoint

1. Update `src/api/client.ts`:
```typescript
export const api = {
  // ... existing methods
  
  async getNewData(params: NewDataParams): Promise<NewDataResponse> {
    const response = await apiClient.get('/api/new-endpoint', { params });
    return response.data;
  },
};
```

2. Create types in `src/types.ts`:
```typescript
export interface NewDataParams {
  id: string;
  filter?: string;
}

export interface NewDataResponse {
  data: NewItem[];
  total: number;
}
```

3. Use in component:
```typescript
const [data, setData] = useState<NewDataResponse | null>(null);

useEffect(() => {
  api.getNewData({ id: '123' })
    .then(setData)
    .catch(console.error);
}, []);
```

### Creating a Zustand Store

```typescript
// src/store/newStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface NewState {
  items: Item[];
  selectedId: string | null;
  addItem: (item: Item) => void;
  selectItem: (id: string) => void;
}

export const useNewStore = create<NewState>()(
  persist(
    (set) => ({
      items: [],
      selectedId: null,
      
      addItem: (item) => set((state) => ({ 
        items: [...state.items, item] 
      })),
      
      selectItem: (id) => set({ selectedId: id }),
    }),
    {
      name: 'new-storage', // localStorage key
    }
  )
);
```

### Styling with MUI

**Theme-based styling:**
```typescript
import { styled } from '@mui/material/styles';
import { Card } from '@mui/material';

const StyledCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(1),
  },
}));
```

**Inline sx prop (for one-off styles):**
```typescript
<Box sx={{ 
  display: 'flex', 
  gap: 2, 
  p: 3,
  bgcolor: 'background.default' 
}}>
  {/* content */}
</Box>
```

### Handling Async Data

**Loading/Error/Success states:**
```typescript
const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
const [data, setData] = useState<Data | null>(null);
const [error, setError] = useState<Error | null>(null);

useEffect(() => {
  setState('loading');
  
  api.fetchData()
    .then((result) => {
      setData(result);
      setState('success');
    })
    .catch((err) => {
      setError(err);
      setState('error');
    });
}, []);

// Render based on state
if (state === 'loading') return <CircularProgress />;
if (state === 'error') return <Alert severity="error">{error.message}</Alert>;
if (state === 'success' && data) return <DataDisplay data={data} />;
```

## Debugging Tips

### React DevTools

1. Install React DevTools browser extension
2. Open DevTools → Components tab
3. Inspect component props/state
4. Profile render performance

### TypeScript Errors

**Check type errors:**
```bash
npm run type-check
```

**Common fixes:**
- Add explicit types to function parameters
- Use type guards for nullable values
- Define interfaces for complex objects
- Use `unknown` instead of `any`

### API Call Debugging

**Axios interceptors (in `api/client.ts`):**
```typescript
// Request interceptor
apiClient.interceptors.request.use((config) => {
  console.log('API Request:', config);
  return config;
});

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response);
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);
```

### Hot Reload Issues

If HMR stops working:
```bash
# Clear Vite cache
rm -rf node_modules/.vite

# Restart dev server
npm run dev
```

### Port Conflicts

If port 5173 is in use:
```bash
# Vite will auto-increment to 5174, 5175, etc.
# Or specify port manually:
npm run dev -- --port 3000
```

## Performance Best Practices

### 1. Avoid Unnecessary Re-renders

```typescript
// ✅ Good: Memoized component
const SessionCard = React.memo(({ session }) => {
  // Component logic
});

// ✅ Good: Memoized callback
const handleClick = useCallback(() => {
  console.log('clicked');
}, []);

// ✅ Good: Memoized value
const sortedSessions = useMemo(() => {
  return sessions.sort((a, b) => b.timestamp - a.timestamp);
}, [sessions]);
```

### 2. Code Splitting

```typescript
// ✅ Good: Lazy load heavy components
const Report = lazy(() => import('./routes/Report'));

function App() {
  return (
    <Suspense fallback={<CircularProgress />}>
      <Route path="/reports" element={<Report />} />
    </Suspense>
  );
}
```

### 3. Image Optimization

```typescript
// ✅ Good: Lazy loading images
<img 
  src={imageUrl} 
  loading="lazy" 
  alt="Description"
/>

// ✅ Good: Responsive images
<img 
  srcSet={`${imageUrl}?w=400 400w, ${imageUrl}?w=800 800w`}
  sizes="(max-width: 600px) 400px, 800px"
  alt="Description"
/>
```

### 4. Bundle Analysis

```bash
# Analyze bundle size
npm run build
npx vite-bundle-visualizer
```

## Troubleshooting

### Common Issues

**Issue: "Module not found"**
```bash
# Solution: Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Issue: TypeScript errors after updating packages**
```bash
# Solution: Regenerate lock file
npm install --legacy-peer-deps
```

**Issue: Build fails but dev works**
```bash
# Solution: Check for dev-only imports
# Remove any imports from 'vite' or dev dependencies
```

**Issue: API CORS errors**
```bash
# Solution: Check backend CORS configuration
# Ensure VITE_BACKEND_URL matches API origin
```

## Resources

### Documentation
- [React Docs](https://react.dev)
- [Material-UI Docs](https://mui.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Zustand Docs](https://github.com/pmndrs/zustand)

### Learning
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [MUI Templates](https://mui.com/material-ui/getting-started/templates/)
- [React Patterns](https://reactpatterns.com/)

### Tools
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [TypeScript Playground](https://www.typescriptlang.org/play)
- [Can I Use](https://caniuse.com/) - Browser compatibility

## Getting Help

- **Issues**: Check GitHub issues for known problems
- **Discussions**: Join GitHub discussions for questions
- **Code Review**: Request review from maintainers
- **Documentation**: Refer to this guide and other docs/

---

Happy coding! 🚀
