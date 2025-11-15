import { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Box, 
  Tabs, 
  Tab, 
  IconButton, 
  useMediaQuery, 
  useTheme,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MicIcon from '@mui/icons-material/Mic';
import HistoryIcon from '@mui/icons-material/History';
import CloudIcon from '@mui/icons-material/Cloud';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SettingsIcon from '@mui/icons-material/Settings';
import { Link, useLocation } from 'react-router-dom';
import PizzaAvatar from './pizza/PizzaAvatar';
import { useThemeMode } from '../theme/ThemeProvider';

export default function Navbar(): JSX.Element {
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { mode, toggleTheme } = useThemeMode();
  const [drawerOpen, setDrawerOpen] = useState(false);
  
  const routes = [
    { path: '/', label: 'Dashboard', icon: DashboardIcon },
    { path: '/recorder', label: 'Record', icon: MicIcon },
    { path: '/history', label: 'History', icon: HistoryIcon },
    { path: '/weather', label: 'Weather', icon: CloudIcon },
    { path: '/report', label: 'Reports', icon: AssessmentIcon },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  const currentTab = routes.findIndex(route => route.path === location.pathname);

  const toggleDrawer = (open: boolean) => (event: React.KeyboardEvent | React.MouseEvent) => {
    if (
      event.type === 'keydown' &&
      ((event as React.KeyboardEvent).key === 'Tab' ||
        (event as React.KeyboardEvent).key === 'Shift')
    ) {
      return;
    }
    setDrawerOpen(open);
  };
  
  return (
    <>
      <AppBar 
        position="sticky" 
        color="default" 
        elevation={0}
        sx={{ 
          backgroundColor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PizzaAvatar mood="happy" size={40} />
            <Box sx={{ fontSize: '20px', fontWeight: 700, fontFamily: '"Nunito", sans-serif' }}>
              Pizza
            </Box>
          </Box>

          {/* Desktop Navigation Tabs */}
          {!isMobile && (
            <Tabs
              value={currentTab === -1 ? false : currentTab}
              sx={{
                flexGrow: 1,
                mx: 3,
                '& .MuiTabs-indicator': {
                  backgroundColor: 'primary.main',
                  height: 3,
                },
              }}
            >
              {routes.map((route) => (
                <Tab
                  key={route.path}
                  label={route.label}
                  component={Link}
                  to={route.path}
                  sx={{
                    minWidth: 90,
                    fontSize: '14px',
                    fontWeight: 500,
                    textTransform: 'none',
                    color: 'text.secondary',
                    '&.Mui-selected': {
                      color: 'primary.main',
                      fontWeight: 600,
                    },
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: '2px',
                    },
                  }}
                />
              ))}
            </Tabs>
          )}

          {/* Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Theme toggle */}
            <IconButton
              onClick={toggleTheme}
              aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
              sx={{ minWidth: 44, minHeight: 44 }}
            >
              {mode === 'light' ? '🌙' : '☀️'}
            </IconButton>

            {/* Mobile Menu Button */}
            {isMobile && (
              <IconButton
                onClick={toggleDrawer(true)}
                aria-label="Open menu"
                sx={{ minWidth: 44, minHeight: 44 }}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer Menu */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={toggleDrawer(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: 280,
            backgroundColor: 'background.paper',
          },
        }}
      >
        <Box
          role="presentation"
          onClick={toggleDrawer(false)}
          onKeyDown={toggleDrawer(false)}
        >
          {/* Drawer Header */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <PizzaAvatar mood="happy" size={36} />
              <Box sx={{ fontSize: '18px', fontWeight: 700, fontFamily: '"Nunito", sans-serif' }}>
                Pizza
              </Box>
            </Box>
            <IconButton 
              onClick={toggleDrawer(false)} 
              aria-label="Close menu"
              sx={{ fontSize: '24px' }}
            >
              ✕
            </IconButton>
          </Box>

          {/* Navigation Menu */}
          <List sx={{ pt: 2 }}>
            {routes.map((route) => {
              const Icon = route.icon;
              return (
                <ListItem key={route.path} disablePadding>
                  <ListItemButton
                    component={Link}
                    to={route.path}
                    selected={location.pathname === route.path}
                    sx={{
                      py: 1.5,
                      px: 3,
                      '&.Mui-selected': {
                        backgroundColor: 'primary.light',
                        color: 'primary.main',
                        fontWeight: 600,
                        '&:hover': {
                          backgroundColor: 'primary.light',
                        },
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                      <Icon />
                    </ListItemIcon>
                    <ListItemText 
                      primary={route.label}
                      primaryTypographyProps={{
                        fontSize: '16px',
                        fontWeight: location.pathname === route.path ? 600 : 400,
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>
    </>
  );
}

