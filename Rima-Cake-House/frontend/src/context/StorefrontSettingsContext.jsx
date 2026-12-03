import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api.js";

const defaults = {
  brandName: "Rima Cake House",
  brandLogo: "/rima-cake-logo.svg",
  heroSlides: [],
  appearance: { floatingStickers: true, ambientMotion: true, accentColor: "#c94c61" }
};
const StorefrontSettingsContext = createContext(null);

export function StorefrontSettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaults);
  const [loaded, setLoaded] = useState(false);

  const refresh = async () => {
    try {
      const { data } = await api.get("/settings/public");
      const next = { ...defaults, ...(data.settings || {}), appearance: { ...defaults.appearance, ...(data.settings?.appearance || {}) } };
      setSettings(next);
      setLoaded(true);
      return next;
    } catch {
      setLoaded(true);
      return settings;
    }
  };

  const save = async nextSettings => {
    const { data } = await api.patch("/settings", nextSettings);
    const next = { ...defaults, ...(data.settings || {}), appearance: { ...defaults.appearance, ...(data.settings?.appearance || {}) } };
    setSettings(next);
    return next;
  };

  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--cherry", settings.appearance?.accentColor || defaults.appearance.accentColor);
  }, [settings.appearance?.accentColor]);

  const value = useMemo(() => ({ settings, setSettings, refresh, save, loaded }), [settings, loaded]);
  return <StorefrontSettingsContext.Provider value={value}>{children}</StorefrontSettingsContext.Provider>;
}

export function useStorefrontSettings() {
  const context = useContext(StorefrontSettingsContext);
  if (!context) throw new Error("useStorefrontSettings must be used inside StorefrontSettingsProvider");
  return context;
}
