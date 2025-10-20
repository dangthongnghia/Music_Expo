import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

const THEME_STORAGE_KEY = '@app_theme_preference';

// Light theme colors
const lightTheme = {
  // Background colors
  background: '#f2f2f7',
  backgroundSecondary: '#ffffff',
  backgroundTertiary: '#f9f9f9',
  
  // Text colors
  text: '#000000',
  textSecondary: '#666666',
  textTertiary: '#999999',
  
  // Border colors
  border: '#e0e0e0',
  borderLight: '#f0f0f0',
  
  // Primary colors
  primary: '#007AFF',
  primaryLight: '#4facfe',
  
  // Status colors
  success: '#34C759',
  error: '#FF3B30',
  warning: '#FF9500',
  
  // Card colors
  card: '#ffffff',
  cardShadow: 'rgba(0, 0, 0, 0.1)',
  
  // Input colors
  input: '#ffffff',
  inputBorder: '#e0e0e0',
  placeholder: '#999999',
  
  // Modal colors
  modalBackground: '#ffffff',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Tab colors
  tabActive: '#007AFF',
  tabInactive: '#999999',
  
  // Player colors
  playerBackground: '#ffffff',
  playerBorder: '#e0e0e0',
};

// Dark theme colors
const darkTheme = {
  // Background colors
  background: '#000000',
  backgroundSecondary: '#1c1c1e',
  backgroundTertiary: '#2c2c2e',
  
  // Text colors
  text: '#ffffff',
  textSecondary: '#ebebf5',
  textTertiary: '#8E8E93',
  
  // Border colors
  border: '#38383a',
  borderLight: '#48484a',
  
  // Primary colors
  primary: '#0A84FF',
  primaryLight: '#64D2FF',
  
  // Status colors
  success: '#30D158',
  error: '#FF453A',
  warning: '#FF9F0A',
  
  // Card colors
  card: '#1c1c1e',
  cardShadow: 'rgba(0, 0, 0, 0.3)',
  
  // Input colors
  input: '#1c1c1e',
  inputBorder: '#38383a',
  placeholder: '#8E8E93',
  
  // Modal colors
  modalBackground: '#1c1c1e',
  overlay: 'rgba(0, 0, 0, 0.7)',
  
  // Tab colors
  tabActive: '#0A84FF',
  tabInactive: '#636366',
  
  // Player colors
  playerBackground: '#1c1c1e',
  playerBorder: '#38383a',
};

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('auto'); // 'light' | 'dark' | 'auto'
  const [isReady, setIsReady] = useState(false);

  // Load saved theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme) {
        setThemeMode(savedTheme);
      }
    } catch (error) {
      console.log('Error loading theme preference:', error);
    } finally {
      setIsReady(true);
    }
  };

  // Determine current theme based on mode
  const getCurrentTheme = () => {
    if (themeMode === 'auto') {
      return systemColorScheme === 'dark' ? darkTheme : lightTheme;
    }
    return themeMode === 'dark' ? darkTheme : lightTheme;
  };

  const isDarkMode = () => {
    if (themeMode === 'auto') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  };

  const toggleTheme = async () => {
    let newMode;
    if (themeMode === 'light') {
      newMode = 'dark';
    } else if (themeMode === 'dark') {
      newMode = 'auto';
    } else {
      newMode = 'light';
    }
    
    setThemeMode(newMode);
    
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
    } catch (error) {
      console.log('Error saving theme preference:', error);
    }
  };

  const setTheme = async (mode) => {
    setThemeMode(mode);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.log('Error saving theme preference:', error);
    }
  };

  const value = {
    theme: getCurrentTheme(),
    themeMode,
    isDark: isDarkMode(),
    toggleTheme,
    setTheme,
    isReady,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
