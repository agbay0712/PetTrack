import React, { createContext, useContext, useState } from 'react';

const lightColors = {
  primary: '#6C63FF',
  background: '#F8F9FE',
  card: '#FFFFFF',
  text: '#1A1A1A',
  subtext: '#757575',
  border: '#E0E0E0',
};

const darkColors = {
  primary: '#8B85FF',
  background: '#121212',
  card: '#1E1E1E',
  text: '#FFFFFF',
  subtext: '#A0A0A0',
  border: '#333333',
};

const ThemeContext = createContext<any>(null);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => setIsDark(!isDark);

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colors, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);