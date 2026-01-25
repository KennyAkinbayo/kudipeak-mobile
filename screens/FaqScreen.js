import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

export default function FaqScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>FAQs</Text>
      <Text style={styles.subtitle}>Quick answers for common questions.</Text>

      <View style={styles.card}>
        <Text style={styles.q}>Why is my transfer pending?</Text>
        <Text style={styles.a}>
          Transfers can be delayed by network issues, bank processing time, or
          security checks. Check Activity for status.
        </Text>

        <Divider />

        <Text style={styles.q}>Why can’t I send above my limit?</Text>
        <Text style={styles.a}>
          Limits protect users and may depend on account verification. You can
          adjust limits in Profile → Limits.
        </Text>

        <Divider />

        <Text style={styles.q}>How do I add or remove a bank?</Text>
        <Text style={styles.a}>
          Go to Profile → Linked Banks to manage your linked accounts.
        </Text>
      </View>

      <Text style={styles.note}>
        More FAQs will be added soon as we finalize support workflows.
      </Text>
    </ScrollView>
  );
}

function Divider() {
  return <View style={styles.divider} />;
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
  q: { fontSize: 14.5, fontWeight: "800", color: "#111827" },
  a: { marginTop: 6, fontSize: 13.5, color: "#6B7280", lineHeight: 20 },
  divider: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 12 },
  note: {
    marginTop: 16,
    fontSize: 12.5,
    color: "#6B7280",
    textAlign: "center",
  },
});
