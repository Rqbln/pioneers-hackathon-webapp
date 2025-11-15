import { createTheme, ThemeOptions } from '@mui/material/styles';

// Pizza Design Tokens
const pizzaTokens = {
  // Primary Colors
  primary: {
    main: '#FF6B35',
    hover: '#FF8C42',
    active: '#E55A2B',
  },
  // Neutral Colors
  neutral: {
    cream: '#F9F4EF',
    beige: '#FFE5D9',
  },
  // Semantic Colors
  semantic: {
    success: '#A8DADC',
    warning: '#F4D35E',
    error: '#EE6C4D',
  },
  // Weather Colors
  weather: {
    sunny: '#FFD93D',
    partlyCloudy: '#C5D5E4',
    rainy: '#6C98B8',
    stormy: '#4A6FA5',
    snowy: '#A8C5DD',
  },
  // Text Colors (light mode)
  text: {
    primary: '#111827',
    secondary: '#374151',
  },
  // Border
  border: '#E5E7EB',
  // Dark Mode Colors
  dark: {
    background: '#0F1115',
    surface: '#141820',
    text: '#E7EAF0',
    primary: '#FF7A4D',
  },
};

// Base theme options
const getThemeOptions = (mode: 'light' | 'dark'): ThemeOptions => ({
  palette: {
    mode,
    primary: {
      main: mode === 'light' ? pizzaTokens.primary.main : pizzaTokens.dark.primary,
      contrastText: '#ffffff',
    },
    secondary: {
      main: pizzaTokens.semantic.success,
    },
    error: {
      main: pizzaTokens.semantic.error,
    },
    warning: {
      main: pizzaTokens.semantic.warning,
    },
    success: {
      main: pizzaTokens.semantic.success,
    },
    background: {
      default: mode === 'light' ? pizzaTokens.neutral.cream : pizzaTokens.dark.background,
      paper: mode === 'light' ? '#FFFFFF' : pizzaTokens.dark.surface,
    },
    text: {
      primary: mode === 'light' ? pizzaTokens.text.primary : pizzaTokens.dark.text,
      secondary: mode === 'light' ? pizzaTokens.text.secondary : pizzaTokens.dark.text,
    },
    divider: mode === 'light' ? pizzaTokens.border : 'rgba(231, 234, 240, 0.12)',
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '40px',
      fontWeight: 700,
      lineHeight: 1.2,
    },
    h2: {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '32px',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h3: {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '24px',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h4: {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    body1: {
      fontSize: '16px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    button: {
      fontSize: '16px',
      fontWeight: 500,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 16,
  },
  spacing: 8, // 8pt grid system
  shadows: [
    'none',
    '0 2px 8px rgba(0,0,0,.08)', // sm
    '0 2px 8px rgba(0,0,0,.08)', // sm
    '0 4px 16px rgba(0,0,0,.12)', // md
    '0 4px 16px rgba(0,0,0,.12)', // md
    '0 4px 16px rgba(0,0,0,.12)', // md
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
    '0 8px 24px rgba(0,0,0,.16)', // lg
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          padding: '12px 24px',
          minHeight: '44px',
          transition: 'all 120ms cubic-bezier(0.22, 1, 0.36, 1)',
          '&:hover': {
            transform: 'translateY(-1px)',
          },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: pizzaTokens.primary.main,
            outlineOffset: '2px',
          },
        },
        sizeLarge: {
          fontSize: '18px',
          padding: '16px 32px',
          minHeight: '52px',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,.08)',
          transition: 'box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          '&:hover': {
            boxShadow: '0 4px 16px rgba(0,0,0,.12)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: '16px',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0,0,0,.08)',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: '44px',
          minHeight: '44px',
          transition: 'all 120ms cubic-bezier(0.22, 1, 0.36, 1)',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: pizzaTokens.primary.main,
            outlineOffset: '2px',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '16px',
            '&:focus-within': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderWidth: '2px',
              },
            },
          },
        },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: {
          maxWidth: '1200px !important',
          paddingLeft: '24px',
          paddingRight: '24px',
          '@media (max-width: 600px)': {
            paddingLeft: '16px',
            paddingRight: '16px',
          },
        },
      },
    },
  },
});

// Create light and dark themes
export const lightTheme = createTheme(getThemeOptions('light'));
export const darkTheme = createTheme(getThemeOptions('dark'));

// Export tokens for use in custom components
export { pizzaTokens };

// Helper function to get current theme
export const getTheme = (mode: 'light' | 'dark') =>
  mode === 'light' ? lightTheme : darkTheme;
