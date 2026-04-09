'use client';

// useState: stores the current theme in memory
// useEffect: runs code after the component loads (like a constructor side effect)
import { useState, useEffect } from 'react';

export default function ThemeToggle() {
  // isDark tracks whether we're in dark mode.
  // useState(true) means "start as true (dark) by default"
  // In C++ terms: bool isDark = true;
  const [isDark, setIsDark] = useState(true);

  // useEffect runs once when the component first loads.
  // We use it to read the saved preference from localStorage.
  // localStorage is like a tiny key-value database in the browser —
  // it persists between page refreshes.
  useEffect(() => {
    // Try to read the saved theme from browser storage
    const saved = localStorage.getItem('theme');

    if (saved === 'light') {
      // User previously chose light mode — apply it
      setIsDark(false);
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      // Default to dark mode
      setIsDark(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []); // The empty [] means "only run this once on mount, not on every render"

  // This function runs when the button is clicked.
  // It flips the theme and saves the preference.
  const toggle = () => {
    const newIsDark = !isDark; // flip: true→false or false→true

    setIsDark(newIsDark); // update the state variable

    // Set a data attribute on the <html> element.
    // Our CSS uses [data-theme="light"] to apply light mode colors.
    // document.documentElement = the <html> tag
    document.documentElement.setAttribute('data-theme', newIsDark ? 'dark' : 'light');

    // Save the choice to localStorage so it persists after refresh
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
  };

  return (
    <button
      onClick={toggle}
      // The button appearance changes based on which theme is active
      className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200 hover:scale-105 active:scale-95"
      style={{
        borderColor: isDark ? '#2A2A50' : '#C8C8DC',
        backgroundColor: isDark ? '#1A1A2E' : '#F0F0F8',
      }}
      // Accessibility: screen readers can announce what the button does
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {/* Sun icon — shown in dark mode to indicate "click for light" */}
      {isDark ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-accent-amber">
          <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/>
          <path d="M12 2V4M12 20V22M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M2 12H4M20 12H22M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      ) : (
        /* Moon icon — shown in light mode to indicate "click for dark" */
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ color: '#555570' }}>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}

      {/* Text label */}
      <span
        className="text-xs font-mono"
        style={{ color: isDark ? '#8888AA' : '#555570' }}
      >
        {isDark ? 'Light' : 'Dark'}
      </span>
    </button>
  );
}
