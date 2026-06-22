import React, {
  createContext,
  useContext,
  useState,
} from 'react';

type Theme = 'light' | 'dark';

type ThemeColors = {
  background: string;
  card: string;
  text: string;
  subtitle: string;
  primary: string;
  border: string;
  input: string;
};

type ThemeContextData = {
  theme: Theme;
  colors: ThemeColors;
  toggleTheme: () => void;
};

const lightColors: ThemeColors = {
  background: '#EEF6FF',
  card: '#FFFFFF',
  text: '#1F2937',
  subtitle: '#6B7280',
  primary: '#0072CE',
  border: '#D1D5DB',
  input: '#F9FAFB',
};

const darkColors: ThemeColors = {
  background: '#111827',
  card: '#1F2937',
  text: '#F9FAFB',
  subtitle: '#D1D5DB',
  primary: '#3B82F6',
  border: '#374151',
  input: '#374151',
};

const ThemeContext = createContext<ThemeContextData>({
  theme: 'light',
  colors: lightColors,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: any) {
  const [theme, setTheme] = useState<Theme>('light');

  const colors = theme === 'light' ? lightColors : darkColors;

  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    );
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colors,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}