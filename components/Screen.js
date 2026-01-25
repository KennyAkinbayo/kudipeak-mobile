import React from "react";
import { View } from "react-native";
import { useTheme } from "../theme/themeContext";

export default function Screen({ style, children }) {
  const { theme } = useTheme();
  return (
    <View style={[{ flex: 1, backgroundColor: theme.colors.bg }, style]}>
      {children}
    </View>
  );
}
