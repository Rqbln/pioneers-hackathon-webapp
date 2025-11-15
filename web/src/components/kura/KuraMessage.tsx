import { Box, Typography, SxProps, Theme } from '@mui/material';
import { ReactNode } from 'react';
import { kuraTokens } from '../../theme/theme';

interface KuraMessageProps {
  children: ReactNode;
  sender?: 'kura' | 'user';
  sx?: SxProps<Theme>;
}

export default function KuraMessage({ children, sender = 'kura', sx }: KuraMessageProps) {
  const isKura = sender === 'kura';

  return (
    <Box
      sx={{
        maxWidth: '640px',
        width: 'fit-content',
        marginLeft: isKura ? 0 : 'auto',
        marginRight: isKura ? 'auto' : 0,
        ...sx,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          backgroundColor: isKura ? kuraTokens.neutral.cream : 'primary.main',
          color: isKura ? 'text.primary' : '#ffffff',
          borderRadius: '16px',
          padding: '16px 20px',
          boxShadow: 1,
          '&::before': {
            content: '""',
            position: 'absolute',
            width: 0,
            height: 0,
            borderStyle: 'solid',
            ...(isKura
              ? {
                  bottom: '12px',
                  left: '-8px',
                  borderWidth: '8px 8px 8px 0',
                  borderColor: `transparent ${kuraTokens.neutral.cream} transparent transparent`,
                }
              : {
                  bottom: '12px',
                  right: '-8px',
                  borderWidth: '8px 0 8px 8px',
                  borderColor: 'transparent transparent transparent',
                  borderLeftColor: 'primary.main',
                }),
          },
        }}
      >
        <Typography variant="body1" component="div">
          {children}
        </Typography>
      </Box>
    </Box>
  );
}
