import React, { createContext, useContext, ReactNode } from 'react';
import { TextStyle, ViewStyle } from 'react-native';

interface Colors {
  primary: string;
  primaryLight: string;
  white: string;
  black: string;
  gray100: string;
  gray200: string;
  gray300: string;
  gray400: string;
  gray500: string;
  gray600: string;
  danger: string;
  success: string;
  background: string;
  surface: string;
  border: string;
  inputBackground: string;
  placeholder: string;
}

interface Typography {
  h1: TextStyle;
  h2: TextStyle;
  h3: TextStyle;
  body: TextStyle;
  bodyMedium: TextStyle;
  bodySmall: TextStyle;
  label: TextStyle;
  caption: TextStyle;
  button: TextStyle;
}

interface Spacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

interface BorderRadius {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

interface Components {
  container: ViewStyle;
  content: ViewStyle;
  header: ViewStyle;
  input: ViewStyle;
  button: ViewStyle;
  buttonDisabled: ViewStyle;
  buttonText: TextStyle;
  linkButton: ViewStyle;
  linkText: TextStyle;
  card: ViewStyle;
  title: TextStyle;
  subtitle: TextStyle;
  label: TextStyle;
  value: TextStyle;
}

interface Theme {
  colors: Colors;
  typography: Typography;
  spacing: Spacing;
  borderRadius: BorderRadius;
  components: Components;
}

const colors: Colors = {
  primary: '#007BFF',
  primaryLight: '#E6F3FF',
  white: '#FFFFFF',
  black: '#000000',
  gray100: '#F8F9FA',
  gray200: '#FAFAFA',
  gray300: '#F0F0F0',
  gray400: '#EEEEEE',
  gray500: '#DDDDDD',
  gray600: '#CCCCCC',
  danger: '#DC3545',
  success: '#28A745',
  background: '#FFFFFF',
  surface: '#FAFAFA',
  border: '#DDDDDD',
  inputBackground: '#FAFAFA',
  placeholder: '#666666',
};

const spacing: Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 15,
  xl: 20,
  xxl: 30,
};

const borderRadius: BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 20,
  full: 50,
};

const typography: Typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333333',
  },
  h2: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
  },
  h3: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  body: {
    fontSize: 16,
    color: '#333333',
  },
  bodyMedium: {
    fontSize: 14,
    color: '#333333',
  },
  bodySmall: {
    fontSize: 12,
    color: '#333333',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  caption: {
    fontSize: 12,
    color: '#666666',
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
};

const components: Components = {
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  header: {
    padding: spacing.xl,
    paddingTop: 60,
    backgroundColor: colors.primary,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    backgroundColor: colors.inputBackground,
    marginBottom: spacing.lg,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  buttonDisabled: {
    backgroundColor: colors.gray600,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  linkText: {
    color: colors.primary,
    fontSize: 16,
  },
  card: {
    marginBottom: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.gray400,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 40,
    color: colors.placeholder,
  },
  label: {
    fontSize: 14,
    color: colors.placeholder,
    marginBottom: 5,
    fontWeight: '600',
  },
  value: {
    fontSize: 16,
    color: '#333333',
  },
};

const theme: Theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  components,
};

const ThemeContext = createContext<Theme | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): Theme => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default theme;