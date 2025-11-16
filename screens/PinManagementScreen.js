// tappay/screens/PinManagementScreen.js
import React, { useEffect, useState, useCallback } from "react";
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
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getPinStatus, setPin } from "../services/security";

const isFourDigits = (v) => /^\d{4}$/.test(String(v || ""));

export default function PinManagementScreen() {
  const [loading, setLoading] = useState(true);
  const [hasPin, setHasPin] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      const status = await getPinStatus();
      setHasPin(Boolean(status));
    } catch (e) {
      Alert.alert("Error", "Unable to fetch PIN status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useFocusEffect(
    useCallback(() => {
      fetchStatus();
    }, [fetchStatus])
  );

  const onSave = async () => {
    // validations (server requires exactly 4 digits)
    if (!isFourDigits(newPin)) {
      Alert.alert("Invalid PIN", "PIN must be exactly 4 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      Alert.alert("Mismatch", "New PIN and confirmation do not match.");
      return;
    }
    if (hasPin && !isFourDigits(currentPin)) {
      Alert.alert("Required", "Enter your current 4-digit PIN.");
      return;
    }

    try {
      setSaving(true);
      await setPin({ currentPin: hasPin ? currentPin : undefined, newPin });
      Alert.alert("Success", hasPin ? "PIN updated." : "PIN created.");
      // clear fields + refresh status
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      fetchStatus();
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Unable to save PIN. Please try again.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <ActivityIndicator color="#00C853" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.title}>{hasPin ? "Change PIN" : "Create PIN"}</Text>

        {hasPin && (
          <TextInput
            style={styles.input}
            placeholder="Current PIN"
            placeholderTextColor="#888"
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            value={currentPin}
            onChangeText={setCurrentPin}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="New PIN (4 digits)"
          placeholderTextColor="#888"
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          value={newPin}
          onChangeText={setNewPin}
        />

        <TextInput
          style={styles.input}
          placeholder="Confirm New PIN"
          placeholderTextColor="#888"
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          value={confirmPin}
          onChangeText={setConfirmPin}
        />

        <TouchableOpacity
          style={[styles.btn, saving && { opacity: 0.6 }]}
          onPress={onSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.btnText}>
              {hasPin ? "Save PIN" : "Create PIN"}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.help}>
          This PIN authorizes transfers. Keep it private.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0C", padding: 16 },
  title: { color: "#fff", fontSize: 18, fontWeight: "800", marginBottom: 16 },
  input: {
    backgroundColor: "#1C1C1E",
    color: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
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
  btnText: { color: "#000", fontWeight: "800", fontSize: 16 },
  help: { color: "#8B939E", fontSize: 12, marginTop: 8, textAlign: "center" },
});
