// tappay/screens/AppearanceScreen.js
import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/themeContext";

export default function AppearanceScreen() {
  // ✅ Matches your ThemeContext API:
  // { mode, accent, colors, setMode, setAccent }
  const { mode, accent, colors, setMode, setAccent } = useTheme();

  const modes = useMemo(
    () => [
      { key: "light", label: "Light" },
      { key: "dark", label: "Dark" },
      { key: "system", label: "System" },
    ],
    []
  );

  // local helper (so we don't depend on ACCENT_COLORS export)
  const ACCENTS = useMemo(
    () => [
      { key: "green", label: "Green", value: "#00FF7F" },
      { key: "blue", label: "Blue", value: "#3B82F6" },
      { key: "purple", label: "Purple", value: "#A855F7" },
    ],
    []
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* If your navigator already sets title="Appearance", don't render a second title here */}
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subtitle, { color: colors.mutedText }]}>
          Choose how TapPay looks on your device.
        </Text>

        {/* THEME */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Theme
          </Text>

          <View
            style={[
              styles.segment,
              {
                backgroundColor: colors.inputBackground,
                borderColor: colors.cardBorder,
              },
            ]}
          >
            {modes.map((m) => {
              const active = mode === m.key;
              return (
                <TouchableOpacity
                  key={m.key}
                  onPress={() => setMode(m.key)}
                  activeOpacity={0.9}
                  style={[
                    styles.segmentBtn,
                    {
                      borderColor: active ? colors.cardBorder : "transparent",
                      backgroundColor: active ? colors.card : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? colors.text : colors.mutedText },
                    ]}
                  >
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ACCENT */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Accent color
          </Text>
          <Text style={[styles.sectionHint, { color: colors.mutedText }]}>
            Used for buttons, highlights, and active states.
          </Text>

          <View style={styles.accentRow}>
            {ACCENTS.map((a) => {
              const active = accent === a.key;
              return (
                <TouchableOpacity
                  key={a.key}
                  onPress={() => setAccent(a.key)}
                  activeOpacity={0.9}
                  style={styles.accentItem}
                >
                  <View
                    style={[
                      styles.accentDot,
                      {
                        backgroundColor: a.value,
                        borderColor: colors.cardBorder,
                      },
                      active && { borderColor: colors.text, borderWidth: 2.5 },
                    ]}
                  />
                  <Text
                    style={[
                      styles.accentLabel,
                      { color: active ? colors.text : colors.mutedText },
                    ]}
                  >
                    {a.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* PREVIEW */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Preview
          </Text>

          <View
            style={[
              styles.previewCard,
              {
                backgroundColor: colors.inputBackground,
                borderColor: colors.cardBorder,
              },
            ]}
          >
            <Text style={[styles.previewLabel, { color: colors.mutedText }]}>
              Cash balance
            </Text>
            <Text style={[styles.previewAmount, { color: colors.text }]}>
              ₦ 29,957.00
            </Text>

            <View style={styles.previewActions}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
              >
                <Text
                  style={[
                    styles.primaryBtnText,
                    { color: colors.primaryTextOnAccent },
                  ]}
                >
                  Primary
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                style={[
                  styles.outlineBtn,
                  {
                    borderColor: colors.cardBorder,
                    backgroundColor: colors.card,
                  },
                ]}
              >
                <Text style={[styles.outlineBtnText, { color: colors.text }]}>
                  Outline
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.tipRow}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={colors.mutedText}
            />
            <Text style={[styles.tipText, { color: colors.mutedText }]}>
              Your choice is saved automatically.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { padding: 16, paddingBottom: 28 },

  subtitle: { fontSize: 13.5, lineHeight: 19, marginBottom: 12 },

  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
  },

  sectionTitle: { fontSize: 16, fontWeight: "900" },
  sectionHint: { marginTop: 6, fontSize: 12.5 },

  segment: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 16,
    padding: 6,
    flexDirection: "row",
    gap: 6,
  },
  segmentBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
  },
  segmentText: { fontWeight: "900", fontSize: 13.5 },

  accentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  accentItem: { alignItems: "center", width: "32%" },
  accentDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
  },
  accentLabel: { marginTop: 8, fontSize: 12.5, fontWeight: "800" },

  previewCard: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
  },
  previewLabel: { fontSize: 12.5, fontWeight: "800" },
  previewAmount: { marginTop: 6, fontSize: 26, fontWeight: "900" },

  previewActions: { flexDirection: "row", gap: 10, marginTop: 14 },
  primaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { fontWeight: "900" },

  outlineBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  outlineBtnText: { fontWeight: "900" },

  tipRow: { flexDirection: "row", gap: 8, alignItems: "center", marginTop: 12 },
  tipText: { fontSize: 12.5, fontWeight: "600" },
});
