// screens/WithdrawScreen.js
import React, { useState } from "react";
import {
  View,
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
import { useNavigation } from "@react-navigation/native";
import { withdraw } from "../services/withdrawals";
import { verifyPin } from "../services/security";

export default function WithdrawScreen() {
  const navigation = useNavigation();

  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const amountNum = Number(amount);
  const pinValid = /^\d{4}$/.test(pin);
  const canSubmit = amountNum > 0 && pinValid && !submitting;

  const onSubmit = async () => {
    setErr("");

    if (!(amountNum > 0)) {
      setErr("Enter an amount greater than 0.");
      return;
    }
    if (!pinValid) {
      setErr("PIN must be exactly 4 digits.");
      return;
    }

    try {
      setSubmitting(true);

      // Optional pre-verify (fast fail UX)
      const ok = await verifyPin(pin);
      if (!ok) {
        setErr("Incorrect PIN. Please try again.");
        setSubmitting(false);
        return;
      }

      await withdraw({ amount: amountNum, pin, note });

      // success
      Alert.alert(
        "Cash out completed",
        `₦ ${amountNum.toLocaleString()} has been queued for cash out.`,
        [
          {
            text: "OK",
            onPress: () => {
              // clear form and go back to Money tab; it auto-refreshes on focus
              setAmount("");
              setPin("");
              setNote("");
              navigation.getParent()?.navigate("Money");
            },
          },
        ]
      );
    } catch (e) {
      const raw =
        e?.error ||
        e?.message ||
        (typeof e === "string" ? e : "Cash out failed. Please try again.");
      const msg = /insufficient/i.test(raw)
        ? "Insufficient balance."
        : /pin.*incorrect/i.test(raw)
        ? "Incorrect PIN."
        : raw;

      // show as alert (buttons MUST be an array)
      Alert.alert("Error", String(msg), [{ text: "OK" }]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0B0B0C" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.title}>Cash Out</Text>

        <Text style={styles.label}>Amount (₦)</Text>
        <TextInput
          placeholder="0.00"
          placeholderTextColor="#8B939E"
          style={styles.input}
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={styles.label}>PIN</Text>
        <TextInput
          placeholder="Enter 4-digit PIN"
          placeholderTextColor="#8B939E"
          style={styles.input}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          value={pin}
          onChangeText={setPin}
        />

        <Text style={styles.label}>Note (optional)</Text>
        <TextInput
          placeholder="Add a note"
          placeholderTextColor="#8B939E"
          style={[styles.input, { height: 90, textAlignVertical: "top" }]}
          multiline
          value={note}
          onChangeText={setNote}
        />

        {!!err && <Text style={styles.error}>{err}</Text>}

        <TouchableOpacity
          style={[styles.btn, !canSubmit && { opacity: 0.6 }]}
          disabled={!canSubmit}
          onPress={onSubmit}
          activeOpacity={0.85}
        >
          {submitting ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.btnText}>Withdraw</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 14,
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
    marginTop: 6,
  },
  btnText: { color: "#000", fontWeight: "900", fontSize: 16 },
  error: {
    color: "#FF4C4C",
    textAlign: "left",
    marginBottom: 6,
  },
});
