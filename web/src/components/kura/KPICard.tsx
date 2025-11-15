import { Card, CardContent, Box, Typography, SxProps, Theme } from '@mui/material';
import { ReactNode } from 'react';

interface KPICardProps {
  icon: ReactNode;
  value: string | number;
  label: string;
  trend?: {
    value: string;
    direction: 'up' | 'down' | 'neutral';
  };
  sx?: SxProps<Theme>;
}

export default function KPICard({ icon, value, label, trend, sx }: KPICardProps) {
  const getTrendColor = () => {
    if (!trend) return 'text.secondary';
    if (trend.direction === 'up') return 'success.main';
    if (trend.direction === 'down') return 'error.main';
    return 'text.secondary';
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
        '&:hover': {
          transform: 'translateY(-2px)',
        },
        ...sx,
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: '12px',
              backgroundColor: 'primary.main',
              color: '#ffffff',
              fontSize: 24,
            }}
          >
            {icon}
          </Box>
          {trend && (
            <Typography
              variant="body2"
              sx={{
                color: getTrendColor(),
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              {trend.direction === 'up' && '↑'}
              {trend.direction === 'down' && '↓'}
              {trend.value}
            </Typography>
          )}
        </Box>
        <Typography
          variant="h2"
          component="div"
          sx={{
            fontWeight: 700,
            marginBottom: 0.5,
            fontSize: { xs: '32px', sm: '40px' },
          }}
        >
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </CardContent>
    </Card>
  );
}
