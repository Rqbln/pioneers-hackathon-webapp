import { useState } from 'react';
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Paper, 
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Stack
} from '@mui/material';
import { purgeWeek } from '../api/client';

type NotificationSeverity = 'success' | 'error' | 'warning' | 'info';

export default function Settings(): JSX.Element {
  const [email] = useState(() => localStorage.getItem('diary_user_email') || 'anonymous');
  const [purgeWeekValue, setPurgeWeekValue] = useState('');
  const [isPurging, setIsPurging] = useState(false);
  
  const [notification, setNotification] = useState<{ message: string; severity: NotificationSeverity } | null>(null);
  const [purgeDialogOpen, setPurgeDialogOpen] = useState(false);
  const [medicalWarningOpen, setMedicalWarningOpen] = useState(false);
  
  const showNotification = (message: string, severity: NotificationSeverity = 'info') => {
    setNotification({ message, severity });
  };
  
  const handlePurge = async () => {
    if (!purgeWeekValue.match(/^\d{4}-W\d{2}$/)) {
      showNotification('Invalid week format. Use YYYY-WW (e.g., 2024-W42)', 'error');
      return;
    }
    
    setPurgeDialogOpen(true);
  };
  
  const confirmPurge = async () => {
    setPurgeDialogOpen(false);
    setIsPurging(true);
    
    try {
      const result = await purgeWeek(email || 'anonymous', purgeWeekValue);
      showNotification(`Deletion successful: ${result.deleted} files deleted`, 'success');
      setPurgeWeekValue('');
    } catch (error) {
      showNotification('Error during deletion: ' + (error as Error).message, 'error');
    } finally {
      setIsPurging(false);
    }
  };
  
  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      
      <Stack spacing={3}>
        {/* Data management */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ color: 'warning.dark', fontWeight: 'bold' }}>
            Data Management
          </Typography>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Purge week (format YYYY-WW)"
              value={purgeWeekValue}
              onChange={(e) => setPurgeWeekValue(e.target.value)}
              placeholder="2024-W42"
              variant="outlined"
              helperText={
                <Typography component="span" sx={{ color: 'error.main', fontWeight: 500 }}>
                  ⚠️ This action is irreversible. All recordings from the week will be deleted.
                </Typography>
              }
            />
            <Button
              variant="contained"
              color="error"
              onClick={handlePurge}
              disabled={isPurging || !purgeWeekValue}
              sx={{ alignSelf: 'flex-start' }}
            >
              {isPurging ? 'Deleting...' : 'Purge Week'}
            </Button>
          </Stack>
        </Paper>
        
        {/* Medical warning */}
        <Paper sx={{ p: 3, border: '2px solid', borderColor: 'error.main' }}>
          <Typography variant="h6" gutterBottom sx={{ color: 'error.dark', fontWeight: 'bold' }}>
            ⚠️ Medical Disclaimer
          </Typography>
          <Typography variant="body1" paragraph sx={{ color: 'text.primary', fontWeight: 500 }}>
            This application is not a medical device and should not be used 
            for medical diagnosis or advice.
          </Typography>
          <Button
            variant="outlined"
            color="error"
            onClick={() => setMedicalWarningOpen(true)}
          >
            View Full Disclaimer
          </Button>
        </Paper>
      </Stack>
      
      {/* Purge confirmation dialog */}
      <Dialog open={purgeDialogOpen} onClose={() => setPurgeDialogOpen(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete all recordings from week {purgeWeekValue}?
            This action is irreversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPurgeDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmPurge} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Medical warning dialog */}
      <Dialog open={medicalWarningOpen} onClose={() => setMedicalWarningOpen(false)}>
        <DialogTitle>
          ⚠️ IMPORTANT WARNING
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            This application is NOT a medical device.
            <br/><br/>
            It should NOT be used for:
            <ul>
              <li>Diagnosing medical conditions</li>
              <li>Replacing medical consultations</li>
              <li>Making treatment decisions</li>
            </ul>
            Always consult a qualified healthcare professional for medical advice.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMedicalWarningOpen(false)} variant="contained">
            I Understand
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Notifications */}
      <Snackbar
        open={!!notification}
        autoHideDuration={6000}
        onClose={() => setNotification(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setNotification(null)} 
          severity={notification?.severity}
          variant="filled"
        >
          {notification?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
