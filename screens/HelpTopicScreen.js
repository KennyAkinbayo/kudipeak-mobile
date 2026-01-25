import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

export default function HelpTopicScreen({ route }) {
  const topic = route?.params?.topic || "general";

  const content = useMemo(() => {
    switch (topic) {
      case "transfers":
        return {
          title: "Transfers",
          body: "Wallet transfers may take a few moments. If a transfer fails, confirm the recipient details and try again. Check Activity for status.",
        };
      case "banks":
        return {
          title: "Linked banks",
          body: "If bank linking fails, confirm your account name and try again. Some banks may not be supported yet in MVP.",
        };
      case "limits":
        return {
          title: "Limits",
          body: "Limits protect accounts. You can adjust send/cash-out limits up to the maximum allowed for your account type.",
        };
      case "account":
        return {
          title: "Account",
          body: "Keep your profile info up to date. Verification (BVN/NIN) will be added later to unlock higher limits.",
        };
      default:
        return {
          title: "Help",
          body: "Support content will be expanded soon. For now, use Report a problem to contact us.",
        };
    }
  }, [topic]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{content.title}</Text>
      <Text style={styles.subtitle}>MVP help guide</Text>

      <View style={styles.card}>
        <Text style={styles.body}>{content.body}</Text>
      </View>

      <Text style={styles.note}>
        If this doesn’t solve it, go back and tap “Report a problem”.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 28, fontWeight: "800", color: "#111827" },
  subtitle: { marginTop: 6, fontSize: 14, color: "#6B7280" },
  card: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    padding: 14,
  },
  body: { fontSize: 14, color: "#374151", lineHeight: 21 },
  note: {
    marginTop: 16,
    fontSize: 12.5,
    color: "#6B7280",
    textAlign: "center",
  },
});
