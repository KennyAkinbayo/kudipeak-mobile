// tappay/theme/themeContext.js
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
} from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ThemeContext = createContext(null);

const STORAGE_KEY = "tappay.theme.v1";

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
  const systemDefaultMode = systemScheme === "light" ? "light" : "dark";

  const [mode, setMode] = useState("light"); // default Cash-like
  const [accent, setAccent] = useState("green");
  const [hydrated, setHydrated] = useState(false);

  // effective mode
  const effectiveMode = mode === "system" ? systemDefaultMode : mode;

  const colors = useMemo(
    () => buildColors(effectiveMode, accent),
    [effectiveMode, accent]
  );

  // 1) load persisted theme once
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved?.mode) setMode(saved.mode);
          if (saved?.accent) setAccent(saved.accent);
        } else {
          // default Cash-like look
          setMode("light");
          setAccent("green");
        }
      } catch (e) {
        // fallback to defaults
        setMode("light");
        setAccent("green");
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  // 2) persist whenever mode/accent changes (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    (async () => {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ mode, accent })
        );
      } catch (e) {
        // ignore persistence errors
      }
    })();
  }, [mode, accent, hydrated]);

  // if user chooses system, optionally listen for changes
  useEffect(() => {
    if (mode !== "system") return;

    const sub = Appearance.addChangeListener(() => {
      // re-render happens automatically
    });

    return () => sub?.remove?.();
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      accent,
      effectiveMode,
      colors,
      setMode,
      setAccent,
    }),
    [mode, accent, effectiveMode, colors]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}
