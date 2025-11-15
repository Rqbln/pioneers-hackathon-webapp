import { useState, useEffect } from 'react';
import { Box, Typography, Button, Alert, Card, CardContent, Chip } from '@mui/material';
import { getWeeklyReport } from '../api/client';
import { WeeklyReportResponse } from '../types';
import { WeekSelector, PizzaLoader, EmotionGauge } from '../components/pizza';

function getScoreColor(score: number): string {
  if (score >= 80) return '#10b981'; // green
  if (score >= 60) return '#3b82f6'; // blue
  if (score >= 40) return '#f59e0b'; // amber
  if (score >= 20) return '#ef4444'; // red
  return '#7c3aed'; // purple
}

export default function Report(): JSX.Element {
  const [week, setWeek] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const start = new Date(year, 0, 1);
    const diff = now.getTime() - start.getTime();
    const oneWeek = 1000 * 60 * 60 * 24 * 7;
    const weekNum = Math.ceil(diff / oneWeek);
    return `${year}-W${weekNum.toString().padStart(2, '0')}`;
  });
  
  const [report, setReport] = useState<WeeklyReportResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await getWeeklyReport(week);
      setReport(response);
    } catch (err) {
      console.error('Failed to fetch report:', err);
      setError('No sessions found for this week');
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch report when week changes
  useEffect(() => {
    fetchReport();
  }, [week]);
  
  const exportToHTML = () => {
    if (!report) return;
    
    const scoreColor = getScoreColor(report.emotion_index);
    
    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rapport Hebdomadaire - Semaine ${report.week}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 2rem; background: #f8fafc; }
        .header { text-align: center; margin-bottom: 3rem; background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .header h1 { color: #1e293b; margin: 0 0 0.5rem 0; }
        .header p { color: #64748b; margin: 0; }
        .card { background: white; padding: 2rem; margin: 1.5rem 0; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .score-card { text-align: center; background: linear-gradient(135deg, ${scoreColor}15 0%, ${scoreColor}05 100%); border: 2px solid ${scoreColor}; }
        .score { font-size: 4rem; font-weight: bold; color: ${scoreColor}; margin: 1rem 0; }
        .badge { display: inline-block; padding: 0.5rem 1rem; background: ${scoreColor}; color: white; border-radius: 20px; font-size: 0.875rem; margin-top: 0.5rem; }
        .list { list-style: none; padding: 0; }
        .list li { padding: 1rem; margin: 0.75rem 0; background: #f8fafc; border-left: 4px solid ${scoreColor}; border-radius: 4px; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
        .stat { text-align: center; padding: 1rem; background: #f8fafc; border-radius: 8px; }
        .stat-value { font-size: 1.5rem; font-weight: bold; color: #1e293b; }
        .stat-label { font-size: 0.875rem; color: #64748b; margin-top: 0.25rem; }
        h2 { color: #1e293b; margin-top: 0; display: flex; align-items: center; gap: 0.5rem; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🦊 Weekly Report</h1>
        <p>Week ${report.week}</p>
        <p style="font-size: 0.875rem;">Generated on ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="card score-card">
        <h2 style="justify-content: center;">💫 Emotional Wellbeing Index</h2>
        <div class="score">${report.emotion_index}/100</div>
        <div class="badge">Based on ${report.sessions} sessions</div>
    </div>
    
    <div class="grid" style="margin: 1.5rem 0;">
        <div class="stat">
            <div class="stat-value">${report.sessions}</div>
            <div class="stat-label">Sessions</div>
        </div>
        <div class="stat">
            <div class="stat-value">${report.prosody_summary?.pitch_mean?.toFixed(0) || 'N/A'} Hz</div>
            <div class="stat-label">Avg Pitch</div>
        </div>
        <div class="stat">
            <div class="stat-value">${report.prosody_summary?.energy_mean?.toFixed(1) || 'N/A'}</div>
            <div class="stat-label">Avg Energy</div>
        </div>
    </div>
    
    <div class="card">
        <h2>✨ Highlights</h2>
        <ul class="list">
            ${report.highlights.map(h => `<li>${h}</li>`).join('')}
        </ul>
    </div>
    
    ${report.themes && report.themes.length > 0 ? `<div class="card">
        <h2>🎯 Main Themes</h2>
        <ul class="list">
            ${report.themes.map(t => `<li>${t}</li>`).join('')}
        </ul>
    </div>` : ''}
    
    ${report.session_summaries && report.session_summaries.length > 0 ? `<div class="card">
        <h2>📊 Sessions Details</h2>
        <p style="color: #64748b; margin-bottom: 1rem;">Individual scores for each session this week</p>
        <ul class="list">
            ${report.session_summaries.map(s => {
              const scoreColor = s.emotion_index >= 80 ? '#10b981' : 
                                 s.emotion_index >= 60 ? '#3b82f6' : 
                                 s.emotion_index >= 40 ? '#f59e0b' : 
                                 s.emotion_index >= 20 ? '#ef4444' : '#7c3aed';
              return `<li style="border-left-color: ${scoreColor};">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <strong>${s.session_id}</strong>
                  <span style="background: ${scoreColor}; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.875rem;">
                    ${s.emotion_index}/100
                  </span>
                </div>
                ${s.events && s.events.length > 0 ? `<div style="margin-top: 0.5rem; font-size: 0.875rem; color: #64748b;">Events: ${s.events.join(', ')}</div>` : ''}
              </li>`;
            }).join('')}
        </ul>
    </div>` : ''}
</body>
</html>`;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-semaine-${report.week}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  return (
    <Box sx={{ maxWidth: '900px', mx: 'auto' }}>
      <Typography variant="h1" component="h1" gutterBottom>
        Weekly Report
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        View your mental health insights for any week
      </Typography>
      
      {/* Week Selector */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
        <WeekSelector
          currentWeek={week}
          onWeekChange={(newWeek) => setWeek(newWeek)}
        />
      </Box>
      
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
          <PizzaLoader />
        </Box>
      )}
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      {report && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Typography variant="h3" component="h2">
              Week {report.week}
            </Typography>
            <Button
              onClick={exportToHTML}
              variant="outlined"
              color="success"
              startIcon={<span>📄</span>}
            >
              Export HTML
            </Button>
          </Box>
          
          {/* Main Score Card */}
          <Card 
            sx={{ 
              mb: 3,
              background: `linear-gradient(135deg, ${getScoreColor(report.emotion_index)}15 0%, ${getScoreColor(report.emotion_index)}05 100%)`,
              border: `2px solid ${getScoreColor(report.emotion_index)}`,
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h5" gutterBottom color="text.secondary">
                💫 Emotional Wellbeing Index
              </Typography>
              <Box sx={{ my: 3 }}>
                <EmotionGauge 
                  value={report.emotion_index} 
                  label="" 
                  trend={report.trend}
                  size={140}
                />
              </Box>
              <Chip 
                label={`Based on ${report.sessions_count || report.sessions || 0} sessions`}
                sx={{ 
                  bgcolor: getScoreColor(report.emotion_index),
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                }}
              />
            </CardContent>
          </Card>
          
          {/* Stats Grid */}
          <Box 
            sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: 2,
              mb: 3,
            }}
          >
            <Card sx={{ textAlign: 'center' }}>
              <CardContent>
                <Typography variant="h3" color="primary">
                  {report.sessions_count || report.sessions || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Sessions
                </Typography>
              </CardContent>
            </Card>
            {report.prosody_summary && (
              <>
                <Card sx={{ textAlign: 'center' }}>
                  <CardContent>
                    <Typography variant="h3" color="primary">
                      {report.prosody_summary.pitch_mean?.toFixed(0) || 'N/A'} Hz
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Pitch
                    </Typography>
                  </CardContent>
                </Card>
                <Card sx={{ textAlign: 'center' }}>
                  <CardContent>
                    <Typography variant="h3" color="primary">
                      {report.prosody_summary.energy_mean?.toFixed(1) || 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Energy
                    </Typography>
                  </CardContent>
                </Card>
              </>
            )}
          </Box>
          
          {/* Highlights */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                ✨ Highlights
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
                {report.highlights.map((highlight, index) => (
                  <Box 
                    key={index}
                    sx={{ 
                      p: 2, 
                      bgcolor: 'grey.50',
                      borderLeft: `4px solid ${getScoreColor(report.emotion_index)}`,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="body1">
                      {highlight}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
          
          {/* Themes */}
          {report.themes && report.themes.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  🎯 Main Themes
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2 }}>
                  {report.themes.map((theme, index) => (
                    <Chip 
                      key={index}
                      label={theme}
                      sx={{ 
                        bgcolor: `${getScoreColor(report.emotion_index)}20`,
                        borderLeft: `3px solid ${getScoreColor(report.emotion_index)}`,
                        borderRadius: 1,
                        px: 1,
                      }}
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
          
          {/* Session Summaries */}
          {report.session_summaries && report.session_summaries.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  📊 Sessions Details
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Individual scores for each session this week
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {report.session_summaries.map((session, index) => (
                    <Box 
                      key={index}
                      sx={{ 
                        p: 2, 
                        bgcolor: 'grey.50',
                        borderLeft: `4px solid ${
                          session.emotion_index >= 80 ? '#10b981' : 
                          session.emotion_index >= 60 ? '#3b82f6' : 
                          session.emotion_index >= 40 ? '#f59e0b' : 
                          session.emotion_index >= 20 ? '#ef4444' : '#7c3aed'
                        }`,
                        borderRadius: 1,
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" fontWeight="bold">
                          {session.session_id}
                        </Typography>
                        <Chip 
                          label={`${session.emotion_index}/100`}
                          size="small"
                          sx={{
                            bgcolor: session.emotion_index >= 80 ? '#10b981' : 
                                     session.emotion_index >= 60 ? '#3b82f6' : 
                                     session.emotion_index >= 40 ? '#f59e0b' : 
                                     session.emotion_index >= 20 ? '#ef4444' : '#7c3aed',
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                      </Box>
                      {session.events && session.events.length > 0 && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Events: {session.events.join(', ')}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
        </Box>
      )}
    </Box>
  );
}
