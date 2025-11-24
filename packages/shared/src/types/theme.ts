export type ThemeType = 'dark' | 'light' | 'rainbow';

export interface ThemeTypography {
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
  };
  fontWeight: {
    normal: string;
    medium: string;
    bold: string;
  };
  lineHeight: {
    tight: string;
    normal: string;
    relaxed: string;
  };
  fontFamily: string;
}

export interface ThemeColors {
  brand: {
    primary: string;
    secondary: string;
    accent: string;
  };
  background: {
    default: string;
    paper: string;
    dark: string;
  };
  text: {
    primary: string;
    secondary: string;
    disabled: string;
  };
  ui: {
    border: string;
    divider: string;
    focus: string;
  };
  status: {
    success: string;
    error: string;
    warning: string;
    info: string;
  };
  pollOptions: {
    [key: string]: string;
  };
}

export interface Theme {
  colors: ThemeColors;
  typography: ThemeTypography;
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  borderRadius: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    full: string;
  };
  boxShadow: {
    none: string;
    sm: string;
    md: string;
    lg: string;
  };
  transition: {
    fast: string;
    normal: string;
    slow: string;
  };
} 