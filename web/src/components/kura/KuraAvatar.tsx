import { Box, SxProps, Theme } from '@mui/material';

type Mood = 'happy' | 'neutral' | 'concerned';

interface KuraAvatarProps {
  mood?: Mood;
  size?: number;
  sx?: SxProps<Theme>;
}

const moodEmojis: Record<Mood, string> = {
  happy: '🦊',
  neutral: '🦊',
  concerned: '🦊',
};

const moodStyles: Record<Mood, SxProps<Theme>> = {
  happy: {
    filter: 'brightness(1.1)',
  },
  neutral: {
    filter: 'none',
  },
  concerned: {
    filter: 'grayscale(0.2)',
  },
};

export default function KuraAvatar({ mood = 'happy', size = 48, sx }: KuraAvatarProps) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.7,
        borderRadius: '50%',
        backgroundColor: 'background.paper',
        boxShadow: 1,
        transition: 'all 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        ...moodStyles[mood],
        ...(sx as any),
      }}
      role="img"
      aria-label={`Kura fox mascot, mood: ${mood}`}
    >
      {moodEmojis[mood]}
    </Box>
  );
}
