import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

export function useTheme(initial: ThemeMode = 'system') {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('life_os_theme') as ThemeMode | null;
    return saved || initial;
  });

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      root.classList.toggle('dark', dark);
    };

    apply();
    localStorage.setItem('life_os_theme', theme);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  return { theme, setTheme: setThemeState };
}
