// Platform-specific interaction utilities
import { Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';

// Haptic feedback for iOS, vibration for Android
export const triggerHaptic = (type = 'light') => {
  if (Platform.OS === 'ios') {
    try {
      switch (type) {
        case 'light':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'heavy':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'success':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'warning':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'error':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        default:
          Haptics.selectionAsync();
      }
    } catch (e) {
      // Haptics not available
    }
  } else if (Platform.OS === 'android') {
    // Simple vibration for Android
    try {
      if (type === 'heavy' || type === 'error') {
        Vibration.vibrate(50);
      } else if (type === 'success') {
        Vibration.vibrate([0, 30, 50, 30]);
      } else {
        Vibration.vibrate(20);
      }
    } catch (e) {
      // Vibration not available
    }
  }
};

export default { triggerHaptic };
