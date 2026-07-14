export type HapticType = 'tick' | 'spin' | 'success' | 'light' | 'medium' | 'heavy' | 'error';

export function triggerHaptic(type: HapticType = 'light'): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !('vibrate' in navigator)) {
    return;
  }

  try {
    switch (type) {
      case 'tick':
      case 'light':
        navigator.vibrate(8); // Crisp micro-tap
        break;
      case 'medium':
        navigator.vibrate(18); // Solid tap
        break;
      case 'heavy':
        navigator.vibrate(35); // Heavy thud
        break;
      case 'spin':
        navigator.vibrate([15, 25, 15]); // Spin pulse
        break;
      case 'success':
        navigator.vibrate([20, 50, 20, 50, 40]); // Winning celebration thrum
        break;
      case 'error':
        navigator.vibrate([50, 80, 50]); // Buzz-buzz error
        break;
    }
  } catch {
    // Ignore vibration quirks on unsupported devices/permissions
  }
}
