import { Alert, AlertTitle, Box } from '@mui/material';

export default function Banner(): JSX.Element {
  return (
    <Box sx={{ borderRadius: 0 }}>
      <Alert 
        severity="warning" 
        sx={{ 
          borderRadius: 0,
          backgroundColor: '#FFF9E6',
          color: '#856404',
          '& .MuiAlert-icon': {
            color: '#F4D35E',
          },
        }}
      >
        <AlertTitle sx={{ fontWeight: 600 }}>⚠️ Not a Medical Device</AlertTitle>
        This application is a wellness coach for personal use only. 
        Always consult a healthcare professional for medical advice.
      </Alert>
    </Box>
  );
}

