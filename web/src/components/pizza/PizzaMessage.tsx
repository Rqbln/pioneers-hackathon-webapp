import { Box, Typography, SxProps, Theme } from '@mui/material';
import { ReactNode } from 'react';
import { pizzaTokens } from '../../theme/theme';

interface PizzaMessageProps {
  children: ReactNode;
  sender?: 'pizza' | 'user';
  sx?: SxProps<Theme>;
}

export default function PizzaMessage({ children, sender = 'pizza', sx }: PizzaMessageProps) {
  const isPizza = sender === 'pizza';

  return (
    <Box
      sx={{
        maxWidth: '640px',
        width: 'fit-content',
        marginLeft: isPizza ? 0 : 'auto',
        marginRight: isPizza ? 'auto' : 0,
        ...sx,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          backgroundColor: isPizza ? pizzaTokens.neutral.cream : 'primary.main',
          color: isPizza ? 'text.primary' : '#ffffff',
          borderRadius: '16px',
          padding: '16px 20px',
          boxShadow: 1,
          '&::before': {
            content: '""',
            position: 'absolute',
            width: 0,
            height: 0,
            borderStyle: 'solid',
            ...(isPizza
              ? {
                  bottom: '12px',
                  left: '-8px',
                  borderWidth: '8px 8px 8px 0',
                  borderColor: `transparent ${pizzaTokens.neutral.cream} transparent transparent`,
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
