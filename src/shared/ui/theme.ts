import { flushSync } from 'react-dom';
import { create } from 'zustand';

export type Theme = 'light' | 'dark';

const root = document.documentElement;

/** What public/theme.js set before the first paint: the choice of this browser or else that of the system. */
export const useTheme = create<{ theme: Theme }>(() => ({ theme: root.dataset.theme === 'dark' ? 'dark' : 'light' }));

export function setTheme(theme: Theme) {
  localStorage.setItem('orgyntra.theme', theme);
  const change = () => {
    root.dataset.theme = theme;
    flushSync(() => useTheme.setState({ theme }));
  };
  if ('startViewTransition' in document) document.startViewTransition(change);
  else change();
}
