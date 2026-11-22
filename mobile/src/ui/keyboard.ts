import type { KeyboardAvoidingViewProps } from 'react-native';

/**
 * Expo apps run edge-to-edge on Android (API 35+), so `adjustResize` no longer
 * resizes the window when the software keyboard opens. KeyboardAvoidingView has
 * to shrink the screen itself, otherwise the keyboard covers focused inputs.
 * `undefined` leaves the component inert on web, where there is no keyboard.
 */
export function keyboardAvoidingBehavior(
  platform: string
): KeyboardAvoidingViewProps['behavior'] {
  if (platform === 'ios') return 'padding';
  if (platform === 'android') return 'height';
  return undefined;
}
