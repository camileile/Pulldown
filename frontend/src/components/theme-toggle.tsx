"use client";

import { MoonIcon, SunIcon } from "@/components/icons";

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const nextIsLight = !root.classList.contains("light");
    root.classList.toggle("light", nextIsLight);
    try {
      window.localStorage.setItem("pulldown-theme", nextIsLight ? "light" : "dark");
    } catch {
      // Storage can be unavailable (private mode); the switch still works for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="pd-btn pd-btn-ghost pd-btn-icon text-ink-muted"
      aria-label="Alternar entre tema Noite e Dia"
      title="Alternar tema"
    >
      <SunIcon className="theme-icon-sun" />
      <MoonIcon className="theme-icon-moon" />
    </button>
  );
}
