// screens/AppearanceScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { useTheme } from "../theme/themeContext";

export default function AppearanceScreen() {
  const { mode, accent, setMode, setAccent, colors } = useTheme();

  const themeChoice = mode; // 'dark' | 'light' | 'system'

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Appearance</Text>

        {/* THEME SECTION */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>Theme</Text>
          <Text style={[styles.cardSubtitle, { color: colors.mutedText }]}>
            Choose how TapPay looks on your device.
          </Text>

          <View style={styles.row}>
            {["dark", "light", "system"].map((modeKey) => (
              <TouchableOpacity
                key={modeKey}
                style={[
                  styles.chip,
                  themeChoice === modeKey && {
                    backgroundColor: colors.text,
                    borderColor: colors.text,
                  },
                ]}
                onPress={() => setMode(modeKey)}
              >
                <Text
                  style={[
                    styles.chipText,
                    themeChoice === modeKey && { color: colors.background },
                  ]}
                >
                  {modeKey === "dark"
                    ? "Dark"
                    : modeKey === "light"
                    ? "Light"
                    : "System"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ACCENT COLOR SECTION */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Accent Color
          </Text>
          <Text style={[styles.cardSubtitle, { color: colors.mutedText }]}>
            Used for buttons, highlights and active states.
          </Text>

          <View style={styles.colorRow}>
            {[
              { key: "green", label: "Green", color: "#00FF7F" },
              { key: "blue", label: "Blue", color: "#3B82F6" },
              { key: "purple", label: "Purple", color: "#A855F7" },
            ].map((item) => (
              <TouchableOpacity
                key={item.key}
                style={styles.colorItem}
                onPress={() => setAccent(item.key)}
              >
                <View
                  style={[
                    styles.colorDot,
                    { backgroundColor: item.color },
                    accent === item.key && {
                      borderWidth: 3,
                      borderColor: colors.text,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.colorLabel,
                    {
                      color:
                        accent === item.key ? colors.text : colors.mutedText,
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* PREVIEW SECTION */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Preview
          </Text>
          <View
            style={[styles.previewCard, { backgroundColor: colors.background }]}
          >
            <Text style={[styles.previewAmount, { color: colors.text }]}>
              ₦ 29,957.00
            </Text>
            <Text style={[styles.previewText, { color: colors.mutedText }]}>
              Example balance card using your theme.
            </Text>

            <View style={styles.previewButtonsRow}>
              <View
                style={[
                  styles.previewPrimaryBtn,
                  { backgroundColor: colors.accent },
                ]}
              >
                <Text
                  style={[
                    styles.previewPrimaryText,
                    { color: colors.primaryTextOnAccent },
                  ]}
                >
                  Primary
                </Text>
              </View>

              <View
                style={[
                  styles.previewOutlineBtn,
                  { borderColor: colors.cardBorder },
                ]}
              >
                <Text
                  style={[styles.previewOutlineText, { color: colors.text }]}
                >
                  Outline
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 16,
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
    fontSize: 13,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    columnGap: 8,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "600",
  },
  colorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  colorItem: {
    alignItems: "center",
    flex: 1,
  },
  colorDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 6,
  },
  colorLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  previewCard: {
    marginTop: 10,
    padding: 16,
    borderRadius: 14,
  },
  previewAmount: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 4,
  },
  previewText: {
    fontSize: 12,
    marginBottom: 16,
  },
  previewButtonsRow: {
    flexDirection: "row",
    columnGap: 10,
  },
  previewPrimaryBtn: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
  },
  previewPrimaryText: {
    fontSize: 14,
    fontWeight: "700",
  },
  previewOutlineBtn: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
  },
  previewOutlineText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
