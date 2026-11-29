import React, { createContext, useContext, useState } from 'react';
import { colors as baseLightColors } from './colors';

export const lightTheme = {
  ...baseLightColors,
  isDark: false,
  cardBackground: '#FFFFFF',
  background: '#F4F6FB',
  headerBackground: '#FFFFFF',
  bottomBarBackground: '#FFFFFF',
  border: '#EEF2F6',
  divider: '#F1F5F9',
  iconBoxBackground: '#F4F6FB',
  textPrimary: baseLightColors.primary,
  textDark: baseLightColors.textDark,
  textMuted: baseLightColors.textMuted,
  textLight: baseLightColors.textLight,
};

export const darkTheme = {
  ...baseLightColors,
  isDark: true,
  primary: '#3B82F6', // Vibrant blue for dark mode visibility
  background: '#0B132B', // Deep tactical navy
  cardBackground: '#162238', // Elevated dark tactical container
  headerBackground: '#101B33',
  bottomBarBackground: '#101B33',
  border: '#22334E',
  divider: '#1E2D44',
  iconBoxBackground: '#1C2B45',
  textPrimary: '#60A5FA',
  textDark: '#F8FAFC', // Crisp white text
  textMuted: '#94A3B8', // Slate grey for subtext
  textLight: '#64748B',
  inputBackground: '#162238',
};

const ThemeContext = createContext({
  isDarkMode: false,
  colors: lightTheme,
  toggleTheme: () => {},
  setDarkMode: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const currentTheme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        colors: currentTheme,
        toggleTheme,
        setDarkMode: setIsDarkMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      isDarkMode: false,
      colors: lightTheme,
      toggleTheme: () => {},
      setDarkMode: () => {},
    };
  }
  return context;
};

export default ThemeContext;
