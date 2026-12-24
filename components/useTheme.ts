'use client';

import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'ivan-theme';

/**
 * The `dark` class on <html> is the single source of truth for the theme. It is
 * set before paint by the boot script in app/layout.tsx, so there is no flash,
 * and every consumer subscribes to it rather than keeping its own copy.
 */
function subscribe(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getServerSnapshot(): Theme {
  return 'dark';
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Switch themes with the new one opening out from the control that was pressed. */
export function revealTheme(theme: Theme, from: Element): void {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('startViewTransition' in document)) {
    setTheme(theme);
    return;
  }
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty('--reveal', `${Math.ceil(radius)}px`);
  root.style.setProperty('--reveal-at', `${x}px ${y}px`);
  root.classList.add('theme-reveal');
  document.startViewTransition(() => setTheme(theme)).finished.finally(() => root.classList.remove('theme-reveal'));
}

export function setTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). The class
    // is already applied, so the toggle still works for this page view.
  }
}
