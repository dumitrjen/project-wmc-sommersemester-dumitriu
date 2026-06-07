import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = 'fittrackThemeMode';

const palettes = {
  light: {
    mode: 'light',
    background: '#f4f1ec',
    surface: '#ffffff',
    surfaceAlt: '#e9efe9',
    text: '#18211f',
    muted: '#68736f',
    border: '#ded8cf',
    primary: '#1f7a5c',
    primarySoft: '#dcefe4',
    primaryText: '#ffffff',
    danger: '#a43b3b',
    hero: '#17201d',
    heroText: '#ffffff',
    input: '#ffffff',
  },
  dark: {
    mode: 'dark',
    background: '#121815',
    surface: '#1c2621',
    surfaceAlt: '#26352e',
    text: '#eef6f1',
    muted: '#a8b8b0',
    border: '#33443c',
    primary: '#7fd6a7',
    primarySoft: '#213d30',
    primaryText: '#102019',
    danger: '#f08a8a',
    hero: '#0d1210',
    heroText: '#f7fff9',
    input: '#16211c',
  },
};

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState('light');
  const [loadingTheme, setLoadingTheme] = useState(true);

  useEffect(() => {
    const restoreTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem(THEME_KEY);
        if (storedTheme === 'light' || storedTheme === 'dark') {
          setThemeMode(storedTheme);
        }
      } catch (error) {
        console.warn('Failed to restore theme:', error);
      } finally {
        setLoadingTheme(false);
      }
    };

    restoreTheme();
  }, []);

  const updateThemeMode = async (nextTheme) => {
    setThemeMode(nextTheme);
    await AsyncStorage.setItem(THEME_KEY, nextTheme);
  };

  const value = useMemo(() => ({
    theme: palettes[themeMode],
    themeMode,
    loadingTheme,
    setThemeMode: updateThemeMode,
    toggleTheme: () => updateThemeMode(themeMode === 'dark' ? 'light' : 'dark'),
  }), [themeMode, loadingTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
};
