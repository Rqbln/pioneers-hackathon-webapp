import { useEffect, useState } from 'react';
import { Box, Typography, Alert, Card, CardContent, Chip } from '@mui/material';
import { 
  getHealth, 
  getWeeklyReport, 
  getSessions, 
  getTrends,
  getWeeks,
  getWeekNumber
} from '../api/client';
import type { WeeklyReportResponse, SessionsResponse, TrendsResponse, HealthResponse } from '../types';
import { 
  KPICard, 
  EmotionGauge, 
  WeatherIcon, 
  WeekSelector,
  PizzaLoader 
} from '../components/pizza';

type WeatherType = 'sunny' | 'partly-cloudy' | 'rainy' | 'stormy' | 'snowy';

function getWeatherFromScore(score: number): WeatherType {
  if (score >= 80) return 'sunny';
  if (score >= 60) return 'partly-cloudy';
  if (score >= 40) return 'rainy';
  if (score >= 20) return 'stormy';
  return 'snowy';
}

function getWeatherLabel(weather: WeatherType): string {
  const labels: Record<WeatherType, string> = {
    'sunny': 'Sunny',
    'partly-cloudy': 'Mostly Sunny',
    'rainy': 'Rainy',
    'stormy': 'Stormy',
    'snowy': 'Snowy',
  };
  return labels[weather];
}

export default function Dashboard(): JSX.Element {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentWeek, setCurrentWeek] = useState(getWeekNumber(new Date()));
  const [availableWeeks, setAvailableWeeks] = useState<string[]>([]);
  
  const [report, setReport] = useState<WeeklyReportResponse | null>(null);
  const [sessions, setSessions] = useState<SessionsResponse | null>(null);
  const [trends, setTrends] = useState<TrendsResponse | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await getHealth();
        setHealth({ ...response, ok: response.status === 'healthy' });
      } catch (error) {
        console.error('Health check failed:', error);
        setHealth({ ok: false, status: 'offline' });
      }
    };
    
    checkHealth();
  }, []);

  useEffect(() => {
    const fetchAvailableWeeks = async () => {
      try {
        const { weeks } = await getWeeks();
        setAvailableWeeks(weeks);
      } catch (error) {
        console.error('Failed to fetch weeks:', error);
      }
    };

    fetchAvailableWeeks();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Fetch in parallel
        const [reportData, sessionsData, trendsData] = await Promise.all([
          getWeeklyReport(currentWeek).catch(() => null),
          getSessions(currentWeek).catch(() => null),
          getTrends(4).catch(() => null),
        ]);

        setReport(reportData);
        setSessions(sessionsData);
        setTrends(trendsData);
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentWeek]);

  const handleWeekChange = (week: string) => {
    setCurrentWeek(week);
  };

  const emotionScore = report?.emotion_index || 0;
  const sessionCount = report?.sessions_count || report?.sessions || sessions?.total || 0;
  const avgSessionsPerDay = sessionCount ? (sessionCount / 7).toFixed(1) : '0.0';
  const weather = getWeatherFromScore(emotionScore);
  const weatherLabel = getWeatherLabel(weather);
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <PizzaLoader />
      </Box>
    );
  }
  
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h1" component="h1" gutterBottom>
          Welcome Back 🦊
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's how your week is going
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Week Selector */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
        <WeekSelector
          currentWeek={currentWeek}
          onWeekChange={handleWeekChange}
          availableWeeks={availableWeeks}
        />
      </Box>

      {/* Main Emotion Gauge */}
      {report ? (
        <Box sx={{ mb: 6, display: 'flex', justifyContent: 'center' }}>
          <Box sx={{ textAlign: 'center' }}>
            <EmotionGauge 
              value={emotionScore} 
              label="Emotional Wellbeing" 
              trend={report.trend}
              size={160}
            />
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center', gap: 2 }}>
              <WeatherIcon weather={weather} size={32} animated />
              <Typography variant="body1" color="text.secondary">
                {weatherLabel}
              </Typography>
            </Box>
          </Box>
        </Box>
      ) : (
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No data available for this week
          </Typography>
        </Box>
      )}

      {/* KPI Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
          gap: 3,
          mb: 4,
        }}
      >
        <KPICard
          icon="📊"
          value={sessionCount}
          label="Sessions This Week"
          trend={report ? { 
            value: trends?.trend_direction === 'up' ? '+' + sessionCount : sessionCount.toString(), 
            direction: trends?.trend_direction || 'neutral' 
          } : undefined}
        />
        <KPICard
          icon="⏱️"
          value={avgSessionsPerDay}
          label="Avg Sessions/Day"
        />
        <KPICard
          icon={health?.ok ? '✅' : '❌'}
          value={health?.ok ? 'Online' : 'Offline'}
          label="System Status"
        />
      </Box>

      {/* Highlights (if available) */}
      {report?.highlights && report.highlights.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h2" gutterBottom sx={{ mb: 3 }}>
            📝 Week Highlights
          </Typography>
          <Box 
            sx={{ 
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            {report.highlights.slice(0, 6).map((highlight, index) => (
              <Card 
                key={index}
                sx={{
                  boxShadow: 1,
                  transition: 'all 0.2s',
                  '&:hover': {
                    boxShadow: 3,
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'start' }}>
                    <Chip 
                      label={`#${index + 1}`} 
                      size="small" 
                      color="primary" 
                      sx={{ mt: 0.5 }}
                    />
                    <Typography variant="body1" sx={{ flex: 1 }}>
                      {highlight}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
          {report.highlights.length > 6 && (
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ mt: 2, textAlign: 'center' }}
            >
              And {report.highlights.length - 6} more highlights...
            </Typography>
          )}
        </Box>
      )}

      {/* Quick Actions */}
      <Box>
        <Typography variant="h3" component="h2" gutterBottom>
          Quick Actions
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Start a new recording session or review your emotional weather patterns.
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
          }}
        >
          <Box 
            sx={{ 
              p: 3, 
              backgroundColor: 'background.paper',
              borderRadius: 2,
              boxShadow: 1,
              cursor: 'pointer',
              transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 3,
              },
            }}
            onClick={() => window.location.href = '/recorder'}
          >
            <Typography variant="h4" gutterBottom>🎙️ Record Session</Typography>
            <Typography variant="body2" color="text.secondary">
              Capture your thoughts and feelings
            </Typography>
          </Box>
          <Box 
            sx={{ 
              p: 3, 
              backgroundColor: 'background.paper',
              borderRadius: 2,
              boxShadow: 1,
              cursor: 'pointer',
              transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 3,
              },
            }}
            onClick={() => window.location.href = '/weather'}
          >
            <Typography variant="h4" gutterBottom>🌤️ View Weather</Typography>
            <Typography variant="body2" color="text.secondary">
              Explore your emotional patterns
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

