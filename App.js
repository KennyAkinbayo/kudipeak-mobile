import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./navigation/RootNavigator";
import { navigationRef } from "./navigation/navigationRef";
import { ThemeProvider, useTheme } from "./theme/themeContext";

function AppNav() {
  const { colors, effectiveMode } = useTheme();

  const navTheme = {
    dark: effectiveMode === "dark",
    colors: {
      primary: colors.accent,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.cardBorder,
      notification: colors.accent,
    },

    // 🔴 THIS WAS MISSING — REQUIRED BY REACT NAVIGATION
    fonts: {
      regular: {
        fontFamily: undefined,
        fontWeight: "400",
      },
      medium: {
        fontFamily: undefined,
        fontWeight: "500",
      },
      bold: {
        fontFamily: undefined,
        fontWeight: "700",
      },
      heavy: {
        fontFamily: undefined,
        fontWeight: "800",
      },
    },
  };

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppNav />
    </ThemeProvider>
  );
}
