import { Box, Typography, Button, SxProps, Theme } from '@mui/material';
import { ReactNode } from 'react';
import PizzaAvatar from './PizzaAvatar';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  sx?: SxProps<Theme>;
}

export default function EmptyState({ icon, title, message, action, sx }: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 6,
        textAlign: 'center',
        minHeight: '300px',
        ...sx,
      }}
    >
      <Box sx={{ marginBottom: 3 }}>
        {icon || <PizzaAvatar mood="neutral" size={80} />}
      </Box>
      <Typography variant="h3" component="h2" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '500px', marginBottom: 3 }}>
        {message}
      </Typography>
      {action && (
        <Button
          variant="contained"
          size="large"
          onClick={action.onClick}
          sx={{ minWidth: '200px' }}
        >
          {action.label}
        </Button>
      )}
    </Box>
  );
}
