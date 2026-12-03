import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);

function preferredTheme() {
  try {
    const saved = localStorage.getItem("rima_theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(preferredTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#1c1413" : "#fffaf5");
    try { localStorage.setItem("rima_theme", theme); } catch {}
  }, [theme]);

  const toggle = () => setTheme(value => value === "light" ? "dark" : "light");
  const value = useMemo(() => ({ theme, toggle, setTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
};
