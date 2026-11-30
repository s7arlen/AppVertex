import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const ThemeContext = createContext();

function getStoredTheme() {
  try {
    const saved = localStorage.getItem('appvertex-theme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  } catch (e) {
    return 'light';
  }
}

function applyThemeToDocument(nextTheme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', nextTheme);
  const csMeta = document.querySelector('meta[name="color-scheme"]');
  if (csMeta) {
    csMeta.setAttribute('content', nextTheme);
  }
}

export function ThemeProvider({ children }) {
  const transitionFrame = useRef(null);
  const [theme, setTheme] = useState(getStoredTheme);

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      localStorage.setItem('appvertex-theme', theme);
    } catch (e) {}
  }, [theme]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'appvertex-theme' && (e.newValue === 'dark' || e.newValue === 'light')) {
        applyThemeToDocument(e.newValue);
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    // Read the current DOM value so rapid consecutive clicks also toggle
    // correctly before React has committed the previous state update.
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';

    // Theme colours are intentionally applied in one paint. Without this guard,
    // the many component-level colour transitions make the whole page look like
    // it is reloading and can expose a brief font flicker.
    root.classList.add('theme-changing');
    applyThemeToDocument(nextTheme);
    try {
      localStorage.setItem('appvertex-theme', nextTheme);
    } catch (e) {}
    setTheme(nextTheme);

    if (transitionFrame.current) {
      cancelAnimationFrame(transitionFrame.current);
    }

    // Wait for the new theme to be painted before re-enabling normal hover and
    // interaction transitions.
    requestAnimationFrame(() => {
      transitionFrame.current = requestAnimationFrame(() => {
        root.classList.remove('theme-changing');
        transitionFrame.current = null;
      });
    });
  };

  const isDark = theme === 'dark';

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
