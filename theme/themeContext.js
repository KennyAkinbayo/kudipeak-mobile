// tappay/theme/themeContext.js
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
} from "react";
import { Appearance } from "react-native";

const ThemeContext = createContext(null);

const ACCENT_COLORS = {
  green: "#00FF7F",
  blue: "#3B82F6",
  purple: "#A855F7",
};

function buildColors(mode, accentKey) {
  const accent = ACCENT_COLORS[accentKey] || ACCENT_COLORS.green;

  if (mode === "light") {
    return {
      mode,
      accent,
      background: "#FFFFFF",
      card: "#F3F4F6",
      cardBorder: "#E5E7EB",
      text: "#111827",
      mutedText: "#6B7280",
      primaryTextOnAccent: "#111827",
      inputBackground: "#F9FAFB",
      inputBorder: "#D1D5DB",
      danger: "#EF4444",
    };
  }

  // dark mode (default)
  return {
    mode: "dark",
    accent,
    background: "#0B0B0C",
    card: "#121315",
    cardBorder: "#26282C",
    text: "#FFFFFF",
    mutedText: "#9AA0A6",
    primaryTextOnAccent: "#000000",
    inputBackground: "#1A1B1E",
    inputBorder: "#26282C",
    danger: "#F97373",
  };
}

export function ThemeProvider({ children }) {
  const systemScheme = Appearance.getColorScheme();
  const defaultMode = systemScheme === "light" ? "light" : "dark";

  const [mode, setMode] = useState(defaultMode); // 'dark' | 'light' | 'system' (we map system to dark/light)
  const [accent, setAccent] = useState("green"); // 'green' | 'blue' | 'purple'

  // if user chooses "system", follow device scheme
  const effectiveMode = mode === "system" ? defaultMode : mode;

  const colors = useMemo(
    () => buildColors(effectiveMode, accent),
    [effectiveMode, accent]
  );

  // optional: listen for system theme changes when mode === 'system'
  useEffect(() => {
    if (mode !== "system") return;

    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      // this triggers a re-render because defaultMode changes
    });

    return () => sub && sub.remove && sub.remove();
  }, [mode]);

  const value = useMemo(
    () => ({
      mode, // 'dark' | 'light' | 'system'
      accent, // 'green' | 'blue' | 'purple'
      colors, // palette object used by screens
      setMode, // update theme mode
      setAccent, // update accent color
    }),
    [mode, accent, colors]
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
