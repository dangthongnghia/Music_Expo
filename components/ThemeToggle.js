import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { triggerHaptic } from '../utils/haptics';

const ThemeToggle = () => {
  const { theme, themeMode, toggleTheme, isDark } = useTheme();

  const handleToggle = () => {
    triggerHaptic('light');
    toggleTheme();
  };

  const getIcon = () => {
    if (themeMode === 'light') return 'sunny';
    if (themeMode === 'dark') return 'moon';
    return 'contrast'; // auto mode
  };

  const getLabel = () => {
    if (themeMode === 'light') return 'Light';
    if (themeMode === 'dark') return 'Dark';
    return 'Auto';
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: theme.backgroundSecondary }]}
      onPress={handleToggle}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.primary }]}>
        <Ionicons name={getIcon()} size={20} color="#fff" />
      </View>
      <View style={styles.labelContainer}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Theme</Text>
        <Text style={[styles.mode, { color: theme.text }]}>{getLabel()}</Text>
      </View>
      <Ionicons 
        name="chevron-forward" 
        size={20} 
        color={theme.textTertiary} 
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: Platform.OS === 'ios' ? 12 : 8,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  labelContainer: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    marginBottom: 2,
  },
  mode: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ThemeToggle;
