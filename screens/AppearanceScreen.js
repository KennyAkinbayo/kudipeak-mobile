// tappay/screens/AppearanceScreen.js
// tappay/screens/AppearanceScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"; // ✅ FIXED
import { useTheme } from "../theme/themeContext";

const THEME_OPTIONS = [
  { key: "dark", label: "Dark" },
  { key: "light", label: "Light" },
  { key: "system", label: "System" },
];

const ACCENT_OPTIONS = [
  { key: "green", label: "Green", swatch: "#00FF7F" },
  { key: "blue", label: "Blue", swatch: "#3B82F6" },
  { key: "purple", label: "Purple", swatch: "#9B5DE5" },
];

export default function AppearanceScreen() {
  const { themeMode, setThemeMode, accent, setAccent, colors } = useTheme();

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background, flex: 1 }]}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Appearance
          </Text>

          {/* Theme Mode Section */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Theme
            </Text>
            <Text
              style={[styles.cardSubtitle, { color: colors.textSecondary }]}
            >
              Choose how TapPay looks on your device.
            </Text>

            <View style={styles.row}>
              {THEME_OPTIONS.map((opt) => {
                const active = themeMode === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? colors.accent : colors.border,
                        backgroundColor: active ? "#111827" : "transparent",
                      },
                    ]}
                    onPress={() => setThemeMode(opt.key)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: active ? colors.accent : colors.textSecondary,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Accent Color Section */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Accent Color
            </Text>
            <Text
              style={[styles.cardSubtitle, { color: colors.textSecondary }]}
            >
              Used for buttons, highlights and active states.
            </Text>

            <View style={styles.accentRow}>
              {ACCENT_OPTIONS.map((opt) => {
                const active = accent === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={styles.accentItem}
                    onPress={() => setAccent(opt.key)}
                    activeOpacity={0.9}
                  >
                    <View
                      style={[
                        styles.accentCircle,
                        {
                          backgroundColor: opt.swatch,
                          borderColor: active ? "#FFFFFF" : "transparent",
                          borderWidth: active ? 3 : 0,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.accentLabel,
                        {
                          color: active ? colors.accent : colors.textSecondary,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Preview card */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Preview
            </Text>
            <View style={[styles.previewCard, { borderColor: colors.border }]}>
              <Text
                style={[styles.previewTitle, { color: colors.textPrimary }]}
              >
                ₦ 29,957.00
              </Text>
              <Text
                style={[styles.previewSub, { color: colors.textSecondary }]}
              >
                Example balance card using your theme.
              </Text>
              <View style={styles.previewButtons}>
                <View
                  style={[
                    styles.previewBtn,
                    { backgroundColor: colors.accent },
                  ]}
                >
                  <Text style={styles.previewBtnText}>Primary</Text>
                </View>
                <View
                  style={[
                    styles.previewBtn,
                    { borderColor: colors.accent, borderWidth: 1 },
                  ]}
                >
                  <Text
                    style={[
                      styles.previewBtnText,
                      { color: colors.accent, backgroundColor: "transparent" },
                    ]}
                  >
                    Outline
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
  },
  accentRow: {
    flexDirection: "row",
    marginTop: 8,
    gap: 16,
  },
  accentItem: {
    alignItems: "center",
  },
  accentCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  accentLabel: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "700",
  },
  previewCard: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  previewTitle: {
    fontSize: 20,
    fontWeight: "900",
  },
  previewSub: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 10,
  },
  previewButtons: {
    flexDirection: "row",
    gap: 10,
  },
  previewBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  previewBtnText: {
    color: "#000",
    fontWeight: "800",
    fontSize: 13,
  },
});
