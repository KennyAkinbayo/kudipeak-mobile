// tappay/theme/themeContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";

const THEME_KEY = "tappay_theme_prefs";

// Possible values:
// themeMode: "dark" | "light" | "system"
// accent: "green" | "blue" | "purple"
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme(); // "light" | "dark" | null

  const [themeMode, setThemeMode] = useState("dark");
  const [accent, setAccent] = useState("green");
  const [ready, setReady] = useState(false);

  // Load saved prefs
  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(THEME_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.themeMode) setThemeMode(parsed.themeMode);
          if (parsed.accent) setAccent(parsed.accent);
        }
      } catch (e) {
        console.log("Theme load error:", e?.message || e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // Save when changed
  useEffect(() => {
    if (!ready) return;
    (async () => {
      try {
        await SecureStore.setItemAsync(
          THEME_KEY,
          JSON.stringify({ themeMode, accent })
        );
      } catch (e) {
        console.log("Theme save error:", e?.message || e);
      }
    })();
  }, [themeMode, accent, ready]);

  // Resolve effective mode
  const resolvedMode =
    themeMode === "system"
      ? systemScheme === "light"
        ? "light"
        : "dark"
      : themeMode;

  // Base colors
  const base =
    resolvedMode === "light"
      ? {
          background: "#F4F4F5",
          card: "#FFFFFF",
          textPrimary: "#111827",
          textSecondary: "#6B7280",
          border: "#E5E7EB",
        }
      : {
          background: "#0B0B0C",
          card: "#121315",
          textPrimary: "#FFFFFF",
          textSecondary: "#9AA0A6",
          border: "#26282C",
        };

  // Accent colors
  const accentMap = {
    green: "#00FF7F",
    blue: "#3B82F6",
    purple: "#9B5DE5",
  };

  const accentColor = accentMap[accent] || accentMap.green;

  const value = {
    themeMode,
    setThemeMode,
    accent,
    setAccent,
    // resolved colors
    colors: {
      ...base,
      accent: accentColor,
      danger: "#EF4444",
    },
  };

  // While loading theme from storage, just render children (defaults = dark)
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within <ThemeProvider>");
  }
  return ctx;
}
