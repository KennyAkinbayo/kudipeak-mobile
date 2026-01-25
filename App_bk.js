import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./navigation/RootNavigator";
import { navigationRef } from "../tappay/navigation/navigationRef";

import { useTheme } from "./theme/themeContext";

import { ThemeProvider } from "./theme/themeContext";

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
      <NavigationContainer ref={navigationRef}>
        <RootNavigator />
      </NavigationContainer>
    </ThemeProvider>
  );
}
