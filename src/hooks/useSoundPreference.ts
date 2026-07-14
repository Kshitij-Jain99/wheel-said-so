import { storageKeys } from '../utils/storage';
import { useLocalStorage } from './useLocalStorage';

export function useSoundPreference() {
  const [soundEnabled, setSoundEnabled] = useLocalStorage<boolean>(
    storageKeys.soundEnabled,
    true,
  );

  return {
    soundEnabled,
    setSoundEnabled,
  };
}
