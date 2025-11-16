// tappay/screens/LimitsScreen.js
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { getLimits, updateLimits } from "../services/limits";

export default function LimitsScreen() {
  const [sendLimit, setSendLimit] = useState(""); // string for input
  const [cashoutLimit, setCashoutLimit] = useState(""); // string for input

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { send, cashout } = await getLimits();
      setSendLimit(send ? String(send) : "0");
      setCashoutLimit(cashout ? String(cashout) : "0");
    } catch (e) {
      console.log("Limits load error:", e?.message || e);
      Alert.alert("Error", "Unable to load limits from server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onSave = async () => {
    // Basic client validation
    const cleanSend = sendLimit.trim();
    const cleanCash = cashoutLimit.trim();

    const sendNum = cleanSend === "" ? 0 : Number(cleanSend.replace(/,/g, ""));
    const cashNum = cleanCash === "" ? 0 : Number(cleanCash.replace(/,/g, ""));

    if (
      Number.isNaN(sendNum) ||
      sendNum < 0 ||
      Number.isNaN(cashNum) ||
      cashNum < 0
    ) {
      Alert.alert(
        "Invalid value",
        "Send and cash-out limits must be numbers ≥ 0."
      );
      return;
    }

    try {
      setSaving(true);
      await updateLimits({ send: sendNum, cashout: cashNum });
      Alert.alert("Success", "Limits updated successfully.");
    } catch (e) {
      console.log("Limits save error:", e?.response?.data || e?.message || e);
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Could not update limits. Please try again.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0B0B0C" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Limits</Text>
        <Text style={styles.subtitle}>
          Set how much you can send or cash out in a single transaction. Enter 0
          for no limit.
        </Text>

        {loading ? (
          <View style={{ paddingVertical: 24 }}>
            <ActivityIndicator color="#00C853" />
          </View>
        ) : (
          <>
            {/* Send limit */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Send limit</Text>
              <Text style={styles.cardHint}>
                Maximum amount you can send in one transfer.
              </Text>

              <Text style={styles.inputLabel}>Send limit (₦)</Text>
              <TextInput
                style={styles.input}
                value={sendLimit}
                onChangeText={setSendLimit}
                keyboardType="numeric"
                placeholder="0 = no limit"
                placeholderTextColor="#8B939E"
              />
            </View>

            {/* Cash-out limit */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Cash-out limit</Text>
              <Text style={styles.cardHint}>
                Maximum amount you can cash out in one withdrawal.
              </Text>

              <Text style={styles.inputLabel}>Cash-out limit (₦)</Text>
              <TextInput
                style={styles.input}
                value={cashoutLimit}
                onChangeText={setCashoutLimit}
                keyboardType="numeric"
                placeholder="0 = no limit"
                placeholderTextColor="#8B939E"
              />
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, saving && { opacity: 0.6 }]}
              onPress={onSave}
              disabled={saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.primaryBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 4,
  },
  subtitle: {
    color: "#9AA0A6",
    fontSize: 12,
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#121315",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#26282C",
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  cardHint: {
    color: "#9AA0A6",
    fontSize: 12,
    marginBottom: 12,
  },
  inputLabel: {
    color: "#B8BFC6",
    fontSize: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#1A1B1E",
    color: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#26282C",
  },
  primaryBtn: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  primaryBtnText: {
    color: "#000",
    fontWeight: "900",
    fontSize: 16,
  },
});
