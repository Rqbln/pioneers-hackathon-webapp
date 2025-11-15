import { Box, SxProps, Theme, keyframes } from '@mui/material';

type Weather = 'sunny' | 'partly-cloudy' | 'rainy' | 'stormy' | 'snowy';

interface WeatherIconProps {
  weather: Weather;
  size?: 24 | 32 | 48;
  animated?: boolean;
  sx?: SxProps<Theme>;
}

const weatherEmojis: Record<Weather, string> = {
  sunny: '☀️',
  'partly-cloudy': '⛅',
  rainy: '🌧️',
  stormy: '⛈️',
  snowy: '❄️',
};

const float = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
`;

export default function WeatherIcon({
  weather,
  size = 32,
  animated = false,
  sx,
}: WeatherIconProps) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size,
        lineHeight: 1,
        animation: animated ? `${float} 3s ease-in-out infinite` : 'none',
        '@media (prefers-reduced-motion: reduce)': {
          animation: 'none',
        },
        ...sx,
      }}
      role="img"
      aria-label={`Weather: ${weather.replace('-', ' ')}`}
    >
      {weatherEmojis[weather]}
    </Box>
  );
}
