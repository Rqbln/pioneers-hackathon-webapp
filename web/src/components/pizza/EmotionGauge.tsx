import { Box, Typography, SxProps, Theme } from '@mui/material';
import { pizzaTokens } from '../../theme/theme';

type Trend = 'up' | 'neutral' | 'down';

interface EmotionGaugeProps {
  value: number; // 0-100
  label: string;
  trend?: Trend;
  size?: number;
  sx?: SxProps<Theme>;
}

const trendIcons: Record<Trend, string> = {
  up: '↑',
  neutral: '→',
  down: '↓',
};

const getWeatherColor = (value: number): string => {
  if (value >= 80) return pizzaTokens.weather.sunny;
  if (value >= 60) return pizzaTokens.weather.partlyCloudy;
  if (value >= 40) return pizzaTokens.weather.rainy;
  if (value >= 20) return pizzaTokens.weather.stormy;
  return pizzaTokens.weather.snowy;
};

export default function EmotionGauge({
  value,
  label,
  trend = 'neutral',
  size = 120,
  sx,
}: EmotionGaugeProps) {
  const color = getWeatherColor(value);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const offset = circumference - (value / 100) * circumference;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        ...sx,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: size,
          height: size,
        }}
      >
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={45}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={45}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </svg>
        {/* Value in center */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
          }}
        >
          <Typography variant="h3" component="div" sx={{ fontWeight: 700 }}>
            {Math.round(value)}
          </Typography>
        </Box>
      </Box>
      {/* Label and trend */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        {trend !== 'neutral' && (
          <Typography
            variant="body2"
            sx={{
              color: trend === 'up' ? 'success.main' : trend === 'down' ? 'error.main' : 'text.secondary',
              fontWeight: 500,
            }}
          >
            {trendIcons[trend]}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
