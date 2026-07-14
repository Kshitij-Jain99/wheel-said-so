import { useCallback, useEffect, useMemo } from 'react';
import { storageKeys } from '../utils/storage';
import { type AppTheme, type ThemeConfig, getThemeConfig } from '../utils/themes';
import { useLocalStorage } from './useLocalStorage';

export type { AppTheme };

export function useTheme() {
  const [themeName, setThemeName] = useLocalStorage<string>(
    storageKeys.theme,
    'Glassmorphism',
  );

  const themeConfig: ThemeConfig = useMemo(() => {
    return getThemeConfig(themeName);
  }, [themeName]);

  const setTheme = useCallback((newTheme: AppTheme | 'dark' | 'light') => {
    if (newTheme === 'dark') {
      setThemeName('Dark');
    } else if (newTheme === 'light') {
      setThemeName('Minimal');
    } else {
      setThemeName(newTheme);
    }
  }, [setThemeName]);

  useEffect(() => {
    const isDark = themeConfig.isDark;
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

    // Apply global typography and body theme classes
    document.documentElement.className = `${isDark ? 'dark' : ''} ${themeConfig.typographyClass}`;
  }, [themeConfig]);

  return {
    theme: themeConfig.name,
    themeConfig,
    isDark: themeConfig.isDark,
    setTheme,
  };
}
