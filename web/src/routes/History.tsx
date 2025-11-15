import { useEffect, useState } from 'react';
import { Box, Typography, Button, Card, CardContent, Chip, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import { getSessions, getSessionDetail } from '../api/client';
import { useStore } from '../store';
import { SessionItem, SessionDetailResponse } from '../types';
import { EmptyState, PizzaLoader, WeekSelector } from '../components/pizza';

export default function History(): JSX.Element {
  const [serverItems, setServerItems] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentWeek, setCurrentWeek] = useState(getCurrentWeek());
  const [selectedSession, setSelectedSession] = useState<SessionDetailResponse | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  
  const recordings = useStore(state => state.recordings);
  
  function getCurrentWeek(): string {
    const now = new Date();
    const year = now.getFullYear();
    const start = new Date(year, 0, 1);
    const diff = now.getTime() - start.getTime();
    const oneWeek = 1000 * 60 * 60 * 24 * 7;
    const week = Math.ceil(diff / oneWeek);
    return `${year}-W${week.toString().padStart(2, '0')}`;
  }
  
  const fetchServerItems = async (week: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await getSessions(week);
      setServerItems(response.sessions || []);
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
      setError((err as Error).message);
      setServerItems([]);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchServerItems(currentWeek);
  }, [currentWeek]);
  
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatSessionName = (sessionId: string, createdAt: string): string => {
    // If session_id is a timestamp (e.g., session_1762007582796), format it nicely
    if (sessionId.startsWith('session_')) {
      const timestamp = sessionId.replace('session_', '');
      if (/^\d+$/.test(timestamp)) {
        const date = new Date(parseInt(timestamp));
        return `Session ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
      }
    }
    // Otherwise use created_at date
    const date = new Date(createdAt);
    return `Session ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
  };

  const handleSessionClick = async (sessionId: string) => {
    setDetailLoading(true);
    setDetailDialogOpen(true);
    setSelectedSession(null);
    
    try {
      const detail = await getSessionDetail(currentWeek, sessionId);
      setSelectedSession(detail);
    } catch (err) {
      console.error('Failed to fetch session details:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDialog = () => {
    setDetailDialogOpen(false);
    setSelectedSession(null);
  };
  
  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h1" component="h1" gutterBottom>
          Session History
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Review your past sessions and recordings
        </Typography>
      </Box>

      {/* Week Selector */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
        <WeekSelector
          currentWeek={currentWeek}
          onWeekChange={(week) => setCurrentWeek(week)}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          onClick={() => fetchServerItems(currentWeek)}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh Server Data'}
        </Button>
      </Box>

      {error && (
        <Box sx={{ mb: 3, p: 2, backgroundColor: 'error.light', borderRadius: 2 }}>
          <Typography color="error.dark">Error: {error}</Typography>
        </Box>
      )}
      
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 4,
        }}
      >
        {/* Local recordings */}
        <Box>
          <Typography variant="h3" component="h2" gutterBottom>
            Local Sessions
          </Typography>
          {recordings.length === 0 ? (
            <EmptyState
              icon="📱"
              title="No local sessions"
              message="Your recordings will appear here after you create them."
            />
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {recordings.map((recording) => (
                <Card key={recording.id}>
                  <CardContent>
                    <Typography variant="h4" gutterBottom>
                      {formatDate(recording.date)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {formatTime(recording.date)} • {formatDuration(recording.durationSec)}
                    </Typography>
                    <Chip 
                      label={recording.status}
                      size="small"
                      color={
                        recording.status === 'Uploaded' ? 'success' : 
                        recording.status === 'Error' ? 'error' : 
                        'default'
                      }
                      sx={{ mb: 2 }}
                    />
                    {recording.blobURL && (
                      <audio 
                        controls 
                        src={recording.blobURL}
                        style={{ width: '100%' }}
                      />
                    )}
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Box>
        
        {/* Server recordings */}
        <Box>
          <Typography variant="h3" component="h2" gutterBottom>
            Server Sessions (Week {currentWeek})
          </Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <PizzaLoader />
            </Box>
          ) : serverItems.length === 0 ? (
            <EmptyState
              icon="☁️"
              title="No server sessions"
              message={`No sessions found for week ${currentWeek}`}
            />
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {serverItems.map((item, index) => (
                <Card 
                  key={index}
                  sx={{
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 3,
                    },
                  }}
                  onClick={() => handleSessionClick(item.session_id)}
                >
                  <CardContent>
                    <Typography variant="h4" gutterBottom>
                      {formatSessionName(item.session_id, item.created_at)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {formatDate(item.created_at)}
                    </Typography>
                    {item.emotion_index !== undefined && (
                      <Box sx={{ my: 2 }}>
                        <Chip 
                          label={`Score: ${item.emotion_index}/100`}
                          sx={{
                            bgcolor: item.emotion_index >= 80 ? '#10b981' : 
                                     item.emotion_index >= 60 ? '#3b82f6' : 
                                     item.emotion_index >= 40 ? '#f59e0b' : 
                                     item.emotion_index >= 20 ? '#ef4444' : '#7c3aed',
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                      </Box>
                    )}
                    <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                      <Chip 
                        label={item.has_transcript ? '✓ Transcript' : '✗ Transcript'} 
                        size="small"
                        color={item.has_transcript ? 'success' : 'error'}
                        variant={item.has_transcript ? 'filled' : 'outlined'}
                      />
                      <Chip 
                        label={item.has_prosody ? '✓ Prosody' : '✗ Prosody'} 
                        size="small"
                        color={item.has_prosody ? 'success' : 'error'}
                        variant={item.has_prosody ? 'filled' : 'outlined'}
                      />
                      <Chip 
                        label={item.has_nlu ? '✓ NLU' : '✗ NLU'} 
                        size="small"
                        color={item.has_nlu ? 'success' : 'error'}
                        variant={item.has_nlu ? 'filled' : 'outlined'}
                      />
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      {/* Session Detail Dialog */}
      <Dialog 
        open={detailDialogOpen} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Session Details
          {selectedSession && ` - ${selectedSession.session_id}`}
        </DialogTitle>
        <DialogContent>
          {detailLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <PizzaLoader />
            </Box>
          ) : selectedSession ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>
              {/* Transcript */}
              {selectedSession.transcript && (
                <Box>
                  <Typography variant="h6" gutterBottom color="primary">
                    📝 Transcript
                  </Typography>
                  <Card sx={{ bgcolor: 'grey.50', p: 2 }}>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {selectedSession.transcript.transcript}
                    </Typography>
                  </Card>
                </Box>
              )}

              {/* NLU Analysis */}
              {selectedSession.nlu && (
                <Box>
                  <Typography variant="h6" gutterBottom color="primary">
                    🧠 NLU Analysis
                  </Typography>
                  <Card sx={{ bgcolor: 'grey.50', p: 2 }}>
                    {selectedSession.nlu.emotion_index !== undefined && (
                      <Box sx={{ mb: 2, textAlign: 'center', py: 2 }}>
                        <Typography variant="body2" fontWeight="bold" gutterBottom>
                          Emotion Score
                        </Typography>
                        <Chip 
                          label={`${selectedSession.nlu.emotion_index}/100`}
                          sx={{
                            fontSize: '1.2rem',
                            px: 2,
                            py: 2.5,
                            bgcolor: selectedSession.nlu.emotion_index >= 80 ? '#10b981' : 
                                     selectedSession.nlu.emotion_index >= 60 ? '#3b82f6' : 
                                     selectedSession.nlu.emotion_index >= 40 ? '#f59e0b' : 
                                     selectedSession.nlu.emotion_index >= 20 ? '#ef4444' : '#7c3aed',
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                      </Box>
                    )}
                    {selectedSession.nlu.sentiment && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" fontWeight="bold">Sentiment:</Typography>
                        <Typography variant="body2">{selectedSession.nlu.sentiment}</Typography>
                      </Box>
                    )}
                    {selectedSession.nlu.emotions && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" fontWeight="bold">Emotions:</Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                          {(() => {
                            const emotions = selectedSession.nlu.emotions;
                            
                            // Handle both object and array formats
                            if (Array.isArray(emotions)) {
                              // If it's an array, filter out invalid values and display with indices
                              return emotions
                                .map((score, index) => ({ emotion: `Emotion ${index + 1}`, score }))
                                .filter(({ score }) => typeof score === 'number' && !isNaN(score))
                                .map(({ emotion, score }) => (
                                  <Chip 
                                    key={emotion} 
                                    label={`${emotion}: ${(score * 100).toFixed(0)}%`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                  />
                                ));
                            } else if (typeof emotions === 'object' && emotions !== null) {
                              // If it's an object, use entries
                              return Object.entries(emotions)
                                .filter(([_, score]) => typeof score === 'number' && !isNaN(score))
                                .map(([emotion, score]) => (
                                  <Chip 
                                    key={emotion} 
                                    label={`${emotion}: ${(score * 100).toFixed(0)}%`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                  />
                                ));
                            }
                            return null;
                          })()}
                        </Box>
                      </Box>
                    )}
                    {selectedSession.nlu.themes && selectedSession.nlu.themes.length > 0 && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" fontWeight="bold">Themes:</Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                          {selectedSession.nlu.themes.map((theme, idx) => (
                            <Chip 
                              key={idx} 
                              label={theme}
                              size="small"
                              color="secondary"
                            />
                          ))}
                        </Box>
                      </Box>
                    )}
                    {selectedSession.nlu.events && selectedSession.nlu.events.length > 0 && (
                      <Box>
                        <Typography variant="body2" fontWeight="bold">Events:</Typography>
                        <Typography variant="body2" component="div">
                          <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
                            {selectedSession.nlu.events.map((event, idx) => (
                              <li key={idx}>{event}</li>
                            ))}
                          </ul>
                        </Typography>
                      </Box>
                    )}
                  </Card>
                </Box>
              )}

              {/* Prosody */}
              {selectedSession.prosody && (
                <Box>
                  <Typography variant="h6" gutterBottom color="primary">
                    🎵 Prosody Analysis
                  </Typography>
                  <Card sx={{ bgcolor: 'grey.50', p: 2 }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">Pitch Mean:</Typography>
                        <Typography variant="body2">{selectedSession.prosody.pitch_mean.toFixed(2)} Hz</Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">Pitch Std:</Typography>
                        <Typography variant="body2">{selectedSession.prosody.pitch_std.toFixed(2)} Hz</Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">Energy Mean:</Typography>
                        <Typography variant="body2">{selectedSession.prosody.energy_mean.toFixed(2)}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">Pause Count:</Typography>
                        <Typography variant="body2">{selectedSession.prosody.pause_count}</Typography>
                      </Box>
                    </Box>
                  </Card>
                </Box>
              )}
            </Box>
          ) : (
            <DialogContentText>
              Failed to load session details.
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
