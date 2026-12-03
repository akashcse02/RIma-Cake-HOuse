import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

export default function ThemeToggle({ compact = false }) {
  const { theme, toggle } = useTheme();
  return <button className={`theme-toggle${compact ? " theme-toggle-compact" : ""}`} onClick={toggle}
    aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>
    {theme === "light" ? <Moon size={16}/> : <Sun size={16}/>}
    <span>{theme === "light" ? "Dark" : "Light"}</span>
  </button>;
}
