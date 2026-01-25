import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";

export default function ReportProblemScreen() {
  const [category, setCategory] = useState("Transfers");
  const [details, setDetails] = useState("");

  const canSend = useMemo(() => details.trim().length >= 10, [details]);

  const submit = () => {
    Alert.alert(
      "Report received",
      "Thanks! For MVP, this will be routed to support later."
    );
    setDetails("");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Report a problem</Text>
      <Text style={styles.subtitle}>
        Describe the issue. Include the amount, recipient, and what you
        expected.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.pills}>
          {["Transfers", "Banks", "Limits", "PIN", "Login"].map((x) => (
            <TouchableOpacity
              key={x}
              onPress={() => setCategory(x)}
              style={[styles.pill, category === x && styles.pillActive]}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.pillText,
                  category === x && styles.pillTextActive,
                ]}
              >
                {x}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { marginTop: 14 }]}>Details</Text>
        <TextInput
          value={details}
          onChangeText={setDetails}
          placeholder="Explain what happened (at least 10 characters)..."
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          multiline
        />

        <TouchableOpacity
          onPress={submit}
          disabled={!canSend}
          activeOpacity={0.85}
          style={[styles.button, !canSend && styles.buttonDisabled]}
        >
          <Text style={styles.buttonText}>Send report</Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          MVP note: This will show as “received” for now. We’ll connect it to a
          real support inbox later.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 28, fontWeight: "800", color: "#111827" },
  subtitle: { marginTop: 6, fontSize: 14, color: "#6B7280", lineHeight: 20 },

  card: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    padding: 14,
  },

  label: { fontSize: 13, fontWeight: "800", color: "#111827" },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
  },
  pillActive: { backgroundColor: "#E8FFF2" },
  pillText: { fontSize: 12.5, fontWeight: "700", color: "#111827" },
  pillTextActive: { color: "#065F46" },

  input: {
    marginTop: 10,
    minHeight: 120,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
    textAlignVertical: "top",
  },

  button: {
    marginTop: 14,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },

  note: { marginTop: 12, fontSize: 12.5, color: "#6B7280", lineHeight: 18 },
});
