'use client';

import React, { useState } from 'react';
import { 
  Button, 
  Menu, 
  MenuItem, 
  Typography, 
  Box, 
  Divider,
  useTheme,
  styled
} from '@mui/material';
import { darkTheme, lightTheme, rainbowTheme } from '@/themes';
import { useTheme as useCustomTheme } from '@/contexts/ThemeContext';

// Styled components for the theme selector
const ThemeOption = styled(MenuItem)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  padding: theme.spacing(2),
  minWidth: '250px',
}));

const ThemeName = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  marginBottom: theme.spacing(0.5),
}));

const ThemeDescription = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: '0.875rem',
  marginBottom: theme.spacing(1),
}));

const ColorPreview = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1),
}));

const ColorDot = styled(Box)(({ color }) => ({
  width: 24,
  height: 24,
  borderRadius: '50%',
  backgroundColor: color,
  border: '1px solid rgba(0, 0, 0, 0.1)',
}));

// Theme definitions with descriptions
const themes = [
  {
    id: 'dark',
    name: 'Dark',
    description: 'Modern and clean with a focus on readability',
    theme: darkTheme,
  },
  {
    id: 'light',
    name: 'Light',
    description: 'Vibrant and energetic with bold colors',
    theme: lightTheme,
  },
  {
    id: 'rainbow',
    name: 'Rainbow',
    description: 'Balanced theme suitable for both light and dark modes',
    theme: rainbowTheme,
  },
];

const ThemeSelector: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const muiTheme = useTheme();
  const { currentTheme, setTheme } = useCustomTheme();

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleThemeSelect = (themeId: string) => {
    setTheme(themeId);
    handleClose();
  };

  return (
    <>
      <Button
        variant="outlined"
        onClick={handleClick}
        sx={{ 
          borderColor: muiTheme.palette.divider,
          color: muiTheme.palette.text.primary,
          '&:hover': {
            borderColor: muiTheme.palette.primary.main,
          }
        }}
      >
        Theme: {themes.find(t => t.id === currentTheme)?.name || 'Dark'}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 3,
          sx: { minWidth: 300, maxWidth: 350 }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold">
            Select Theme
          </Typography>
        </Box>
        <Divider />
        {themes.map((theme) => (
          <ThemeOption 
            key={theme.id} 
            onClick={() => handleThemeSelect(theme.id)}
            selected={currentTheme === theme.id}
          >
            <ThemeName variant="body1">{theme.name}</ThemeName>
            <ThemeDescription variant="body2">
              {theme.description}
            </ThemeDescription>
            <ColorPreview>
              <ColorDot color={theme.theme['primary-color']} />
              <ColorDot color={theme.theme['secondary-color']} />
              <ColorDot color={theme.theme['accent-color']} />
              <ColorDot color={theme.theme['background-color']} />
            </ColorPreview>
          </ThemeOption>
        ))}
      </Menu>
    </>
  );
};

export default ThemeSelector; 