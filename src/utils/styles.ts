import { Platform, ViewStyle } from 'react-native';

/**
 * Cross-platform gap utility that works on web and native
 * Use this instead of direct `gap` in StyleSheet for web compatibility
 */
export const createGap = (size: number): ViewStyle => {
  if (Platform.OS === 'web') {
    return {
      // Web fallback using CSS gap
      // @ts-ignore - gap is supported in web
      gap: size,
    };
  }
  return { gap: size };
};

/**
 * Alternative: Use margin-based spacing for full compatibility
 */
export const rowGap = (size: number): ViewStyle => ({
  marginVertical: size / 2,
});

export const columnGap = (size: number): ViewStyle => ({
  marginHorizontal: size / 2,
});
