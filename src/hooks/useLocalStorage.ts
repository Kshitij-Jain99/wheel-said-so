import { type Dispatch, type SetStateAction, useCallback, useEffect, useState } from 'react';

/**
 * Production-ready hook for syncing state with LocalStorage.
 * Handles storage quota limits, JSON parse errors, private browsing restrictions,
 * and cross-tab/window synchronization cleanly.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  // Read initial state with full error handling
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const storedValue = window.localStorage.getItem(key);
      if (storedValue === null || storedValue === 'undefined') {
        return initialValue;
      }
      return JSON.parse(storedValue) as T;
    } catch (error) {
      console.warn(`[useLocalStorage] Error reading key "${key}":`, error);
      return initialValue;
    }
  });

  // Sync state changes to LocalStorage safely
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      if (value === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      console.warn(`[useLocalStorage] Error setting key "${key}" to LocalStorage:`, error);
    }
  }, [key, value]);

  // Listen for cross-tab storage changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null && event.newValue !== 'undefined') {
        try {
          setValue(JSON.parse(event.newValue) as T);
        } catch {
          // Ignore invalid cross-tab JSON updates
        }
      } else if (event.key === key && event.newValue === null) {
        setValue(initialValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue]);

  const updateValue = useCallback<Dispatch<SetStateAction<T>>>((nextValue) => {
    setValue(nextValue);
  }, []);

  return [value, updateValue];
}
