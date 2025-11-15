import { Box, IconButton, Typography, Menu, MenuItem, SxProps, Theme } from '@mui/material';
import { useState } from 'react';

interface WeekSelectorProps {
  currentWeek: string;
  onWeekChange: (week: string) => void;
  availableWeeks?: string[];
  sx?: SxProps<Theme>;
}

export default function WeekSelector({
  currentWeek,
  onWeekChange,
  availableWeeks = [],
  sx,
}: WeekSelectorProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleWeekSelect = (week: string) => {
    onWeekChange(week);
    handleClose();
  };

  const goToPreviousWeek = () => {
    const [year, week] = currentWeek.split('-W').map(Number);
    const prevWeek = week === 1 ? 52 : week - 1;
    const prevYear = week === 1 ? year - 1 : year;
    onWeekChange(`${prevYear}-W${String(prevWeek).padStart(2, '0')}`);
  };

  const goToNextWeek = () => {
    const [year, week] = currentWeek.split('-W').map(Number);
    const nextWeek = week === 52 ? 1 : week + 1;
    const nextYear = week === 52 ? year + 1 : year;
    onWeekChange(`${nextYear}-W${String(nextWeek).padStart(2, '0')}`);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        padding: '8px 16px',
        backgroundColor: 'background.paper',
        borderRadius: '16px',
        boxShadow: 1,
        position: 'sticky',
        top: 80,
        zIndex: 10,
        '@media (max-width: 600px)': {
          top: 64,
        },
        ...sx,
      }}
    >
      <IconButton
        onClick={goToPreviousWeek}
        aria-label="Previous week"
        size="small"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        ←
      </IconButton>

      <Box
        onClick={handleClick}
        sx={{
          cursor: 'pointer',
          padding: '8px 16px',
          borderRadius: '8px',
          minWidth: '140px',
          textAlign: 'center',
          transition: 'background-color 120ms cubic-bezier(0.22, 1, 0.36, 1)',
          '&:hover': {
            backgroundColor: 'action.hover',
          },
        }}
        role="button"
        tabIndex={0}
        aria-label="Select week"
        aria-expanded={open}
      >
        <Typography variant="body1" fontWeight={500}>
          Week {currentWeek}
        </Typography>
      </Box>

      <IconButton
        onClick={goToNextWeek}
        aria-label="Next week"
        size="small"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        →
      </IconButton>

      {availableWeeks.length > 0 && (
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'center',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'center',
          }}
        >
          {availableWeeks.map((week) => (
            <MenuItem
              key={week}
              onClick={() => handleWeekSelect(week)}
              selected={week === currentWeek}
            >
              Week {week}
            </MenuItem>
          ))}
        </Menu>
      )}
    </Box>
  );
}
