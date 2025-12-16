// tappay/theme/theme.js
import React, { createContext, useContext, useMemo, useState } from "react";
import { Appearance } from "react-native";

const ThemeContext = createContext(null);

// You can tweak these later
const lightColors = {
  background: "#FFFFFF",
  card: "#F4F4F5",
  text: "#111827",
  muted: "#6B7280",
  primary: "#00C853",
  danger: "#EF4444",
};

const darkColors = {
  background: "#020617",
  card: "#111827",
  text: "#F9FAFB",
  muted: "#9CA3AF",
  primary: "#00FF7F",
  danger: "#F87171",
};

export function ThemeProvider({ children }) {
  // default to dark for now (most Android users)
  const systemScheme = Appearance.getColorScheme();
  const [mode, setMode] = useState(systemScheme === "light" ? "light" : "dark");

  const value = useMemo(
    () => ({
      mode,
      setMode,
      colors: mode === "light" ? lightColors : darkColors,
    }),
    [mode]
  );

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
