import React, { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fundWallet } from "../services/wallet";

export default function AddCashScreen({ navigation }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const amountNumber = Number(amount);
  const formValid = !Number.isNaN(amountNumber) && amountNumber > 0;

  const handleFund = async () => {
    setErr("");
    if (!formValid) {
      setErr("Enter a valid amount greater than 0.");
      return;
    }

    try {
      setLoading(true);
      await fundWallet({ amount: amountNumber, note });
      Alert.alert("Success", "Cash added successfully.", [
        {
          text: "OK",
          onPress: () => navigation.getParent()?.navigate("Money"),
        },
      ]);
      setAmount("");
      setNote("");
    } catch (e) {
      const raw = e?.message || e?.error || String(e);
      const msg = /invalid/i.test(raw)
        ? "Invalid amount."
        : /network|server/i.test(raw)
        ? "Unable to reach server."
        : raw || "Failed to add cash.";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B0B0C" }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={{ padding: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Add Cash</Text>

          <Text style={styles.label}>Amount (₦)</Text>
          <TextInput
            placeholder="0.00"
            placeholderTextColor="#8B939E"
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Note (optional)</Text>
          <TextInput
            placeholder="Add a note"
            placeholderTextColor="#8B939E"
            style={[styles.input, { height: 90, textAlignVertical: "top" }]}
            value={note}
            onChangeText={setNote}
            multiline
          />

          {!!err && <Text style={styles.error}>{err}</Text>}

          <TouchableOpacity
            style={[styles.btn, !formValid && { opacity: 0.6 }]}
            onPress={handleFund}
            activeOpacity={0.85}
            disabled={!formValid || loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.btnText}>Add Cash</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  label: { color: "#B8BFC6", fontSize: 12, marginBottom: 6 },
  input: {
    backgroundColor: "#1A1B1E",
    color: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#26282C",
  },
  btn: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: { color: "#000", fontWeight: "800", fontSize: 16 },
  error: {
    color: "#FF4C4C",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 6,
  },
});
