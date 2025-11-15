import { useState, useRef, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  Card, 
  CardContent, 
  Button,
  Chip,
  Alert,
  Snackbar,
  keyframes 
} from '@mui/material';
import { uploadRecording } from '../api/client';
import { useStore } from '../store';
import { RecordingItem } from '../types';
import { EmptyState, PizzaLoader } from '../components/pizza';

const pulse = keyframes`
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 107, 53, 0.7);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 0 20px rgba(255, 107, 53, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 107, 53, 0);
  }
`;

export default function Recorder(): JSX.Element {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [notification, setNotification] = useState<{open: boolean, message: string, severity: 'success' | 'error' | 'info'}>({
    open: false,
    message: '',
    severity: 'info'
  });
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  
  const { addRecording, updateRecording } = useStore();
  
  const showNotification = (message: string, severity: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ open: true, message, severity });
  };
  
  const closeNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };
  
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);
  
  const getUserId = (): string => {
    return localStorage.getItem('diary_user_email') || 'anonymous';
  };
  
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      });
      
      streamRef.current = stream;
      chunksRef.current = [];
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const blobURL = URL.createObjectURL(blob);
        
        const recording: RecordingItem = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          durationSec: duration,
          blobURL,
          status: 'Pending',
          filename: `recording-${Date.now()}.webm`
        };
        
        addRecording(recording);
        
        // Clean up stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      };
      
      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setDuration(0);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      showNotification('Error starting recording. Please check microphone permissions.', 'error');
    }
  };
  
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };
  
  const uploadRecordingById = async (recordingId: string) => {
    const recording = useStore.getState().recordings.find(r => r.id === recordingId);
    if (!recording) return;
    
    setIsUploading(true);
    updateRecording(recordingId, { status: 'Uploading...' as any });
    
    try {
      // Convert blob URL to blob
      const response = await fetch(recording.blobURL);
      const blob = await response.blob();
      const file = new File([blob], recording.filename || 'recording.webm', { type: 'audio/webm' });
      
      console.log('Starting upload:', {
        filename: file.name,
        size: file.size,
        type: file.type,
        userId: getUserId()
      });
      
      const result = await uploadRecording(file, getUserId());
      
      updateRecording(recordingId, { status: 'Uploaded' });
      showNotification('Recording uploaded successfully! Processing...', 'success');
      console.log('Upload successful:', result);
      
    } catch (error) {
      console.error('Upload failed:', error);
      updateRecording(recordingId, { status: 'Error' });
      
      // Better error messages
      let errorMessage = 'Upload failed';
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        errorMessage = 'Network error: Cannot reach server. Check your connection or API URL.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      showNotification(errorMessage, 'error');
    } finally {
      setIsUploading(false);
    }
  };
  
  const recordings = useStore(state => state.recordings);
  
  return (
    <Box>
      <Typography variant="h1" component="h1" gutterBottom>
        Record Session
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Capture your thoughts and feelings 🦊
      </Typography>
      
      {/* Recording Interface */}
      <Box 
        sx={{ 
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          py: 6,
          px: 3,
          backgroundColor: 'background.paper',
          borderRadius: 3,
          boxShadow: 1,
          mb: 6,
        }}
      >
        {/* Duration Display */}
        <Typography 
          variant="h1" 
          component="div"
          sx={{ 
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: { xs: '48px', sm: '64px' },
            fontWeight: 700,
            color: isRecording ? 'primary.main' : 'text.primary',
          }}
        >
          {formatDuration(duration)}
        </Typography>
        
        {/* Record Button */}
        <IconButton
          onClick={isRecording ? stopRecording : startRecording}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          sx={{
            width: { xs: 72, sm: 88 },
            height: { xs: 72, sm: 88 },
            backgroundColor: isRecording ? 'error.main' : 'primary.main',
            color: '#ffffff',
            fontSize: { xs: '32px', sm: '40px' },
            animation: isRecording ? `${pulse} 2s ease-in-out infinite` : 'none',
            transition: 'all 240ms cubic-bezier(0.22, 1, 0.36, 1)',
            '@media (prefers-reduced-motion: reduce)': {
              animation: 'none',
            },
            '&:hover': {
              backgroundColor: isRecording ? 'error.dark' : 'primary.dark',
              transform: 'scale(1.05)',
            },
            '&:focus-visible': {
              outline: '3px solid',
              outlineColor: 'primary.main',
              outlineOffset: '4px',
            },
          }}
        >
          {isRecording ? '⏹️' : '🎙️'}
        </IconButton>
        
        <Typography variant="body1" color="text.secondary">
          {isRecording ? 'Recording in progress...' : 'Tap to start recording'}
        </Typography>
      </Box>
      
      {/* Recordings List */}
      <Box>
        <Typography variant="h3" component="h2" gutterBottom>
          Recent Sessions
        </Typography>
        
        {recordings.length === 0 ? (
          <EmptyState
            title="No recordings yet"
            message="Start your first session by tapping the record button above."
            action={{
              label: 'Start Recording',
              onClick: startRecording,
            }}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recordings.map((recording) => (
              <Card key={recording.id}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h4" gutterBottom>
                        {new Date(recording.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {new Date(recording.date).toLocaleTimeString('en-US')} • {formatDuration(recording.durationSec)}
                      </Typography>
                      <Chip 
                        label={recording.status}
                        size="small"
                        color={
                          recording.status === 'Uploaded' ? 'success' : 
                          recording.status === 'Error' ? 'error' : 
                          'default'
                        }
                        sx={{ mt: 1 }}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                      <audio 
                        controls 
                        src={recording.blobURL}
                        style={{ maxWidth: '100%' }}
                      />
                      {(recording.status === 'Pending' || recording.status === 'Error') && (
                        <Button
                          variant="contained"
                          color={recording.status === 'Error' ? 'error' : 'primary'}
                          onClick={() => uploadRecordingById(recording.id)}
                          disabled={isUploading}
                        >
                          {isUploading ? <PizzaLoader size={24} /> : (recording.status === 'Error' ? 'Retry' : 'Upload')}
                        </Button>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Box>
      
      {/* Notification Snackbar */}
      <Snackbar 
        open={notification.open} 
        autoHideDuration={6000} 
        onClose={closeNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={closeNotification} severity={notification.severity} sx={{ width: '100%' }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

