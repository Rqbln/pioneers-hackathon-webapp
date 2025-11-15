import { Box, CircularProgress, SxProps, Theme, keyframes } from '@mui/material';
import KuraAvatar from './KuraAvatar';

interface KuraLoaderProps {
  size?: number;
  sx?: SxProps<Theme>;
}

const breathe = keyframes`
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
`;

export default function KuraLoader({ size = 80, sx }: KuraLoaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        width: size,
        height: size,
        ...sx,
      }}
    >
      <CircularProgress
        size={size}
        thickness={3}
        sx={{
          position: 'absolute',
          color: 'primary.main',
        }}
      />
      <Box
        sx={{
          animation: `${breathe} 2s ease-in-out infinite`,
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none',
          },
        }}
      >
        <KuraAvatar mood="happy" size={size * 0.6} />
      </Box>
    </Box>
  );
}
