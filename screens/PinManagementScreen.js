// tappay/screens/PinManagementScreen.js
// Cash App–like (clean white) Manage PIN screen
// ✅ Backend/service calls untouched: getPinStatus(), setPin() from ../services/security

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getPinStatus, setPin } from "../services/security";

export default function PinManagementScreen({ navigation, route }) {
  const next = route?.params?.next; // keep your existing pattern if you use it

  // data
  const [hasPin, setHasPinState] = useState(false);

  // form
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  // show/hide toggles
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // ui
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const digitsOnly = (v) =>
    String(v || "")
      .replace(/[^\d]/g, "")
      .slice(0, 4);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const status = await getPinStatus(); // ✅ unchanged
      setHasPinState(!!status);

      // reset fields
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");

      // reset eyes
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (e) {
      Alert.alert("Error", e?.message || "Unable to load PIN status.");
      setHasPinState(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pinsMatch = useMemo(() => newPin === confirmPin, [newPin, confirmPin]);

  const canSave = useMemo(() => {
    if (saving || loading) return false;

    // must be 4 digits
    if (!/^\d{4}$/.test(newPin)) return false;
    if (!/^\d{4}$/.test(confirmPin)) return false;
    if (!pinsMatch) return false;

    // if user already has a PIN, currentPin is required and must be 4 digits
    if (hasPin && !/^\d{4}$/.test(currentPin)) return false;

    return true;
  }, [saving, loading, hasPin, currentPin, newPin, confirmPin, pinsMatch]);

  const onSave = async () => {
    if (!canSave) return;

    try {
      setSaving(true);

      // ✅ backend call unchanged
      await setPin({
        currentPin: hasPin ? currentPin : undefined,
        newPin,
      });

      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");

      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);

      Alert.alert("Success", "PIN updated successfully.");

      // optional flow continuation
      if (next) {
        navigation.reset({
          index: 0,
          routes: [{ name: next }],
        });
      }
    } catch (e) {
      const msg =
        e?.response?.data?.error || e?.message || "Failed to save PIN.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.subtitle}>
          This PIN authorizes transfers. Keep it private.
        </Text>

        <View style={styles.card}>
          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator />
              <Text style={styles.loadingText}>Loading…</Text>
            </View>
          ) : (
            <>
              {/* Current PIN (only if hasPin) */}
              {hasPin && (
                <View style={{ marginTop: 10 }}>
                  <Text style={styles.label}>Current PIN</Text>

                  <View style={styles.inputWrap}>
                    <TextInput
                      style={styles.input}
                      value={currentPin}
                      onChangeText={(v) => setCurrentPin(digitsOnly(v))}
                      placeholder="Enter current PIN"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="number-pad"
                      secureTextEntry={!showCurrent}
                      maxLength={4}
                      editable={!saving}
                    />

                    <TouchableOpacity
                      onPress={() => setShowCurrent((v) => !v)}
                      style={styles.eyeBtn}
                      activeOpacity={0.85}
                      disabled={saving}
                    >
                      <Ionicons
                        name={showCurrent ? "eye-off-outline" : "eye-outline"}
                        size={18}
                        color="#6B7280"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* New PIN */}
              <View style={{ marginTop: 14 }}>
                <Text style={styles.label}>New PIN</Text>

                <View style={styles.inputWrap}>
                  <TextInput
                    style={styles.input}
                    value={newPin}
                    onChangeText={(v) => setNewPin(digitsOnly(v))}
                    placeholder="4 digits"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    secureTextEntry={!showNew}
                    maxLength={4}
                    editable={!saving}
                  />

                  <TouchableOpacity
                    onPress={() => setShowNew((v) => !v)}
                    style={styles.eyeBtn}
                    activeOpacity={0.85}
                    disabled={saving}
                  >
                    <Ionicons
                      name={showNew ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm PIN */}
              <View style={{ marginTop: 14 }}>
                <Text style={styles.label}>Confirm new PIN</Text>

                <View style={styles.inputWrap}>
                  <TextInput
                    style={styles.input}
                    value={confirmPin}
                    onChangeText={(v) => setConfirmPin(digitsOnly(v))}
                    placeholder="Re-enter new PIN"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    secureTextEntry={!showConfirm}
                    maxLength={4}
                    editable={!saving}
                  />

                  <TouchableOpacity
                    onPress={() => setShowConfirm((v) => !v)}
                    style={styles.eyeBtn}
                    activeOpacity={0.85}
                    disabled={saving}
                  >
                    <Ionicons
                      name={showConfirm ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                </View>

                {/* mismatch helper */}
                {confirmPin.length > 0 && !pinsMatch ? (
                  <Text style={styles.errorText}>PINs do not match.</Text>
                ) : null}
              </View>

              {/* Info */}
              <View style={styles.hintRow}>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color="#6B7280"
                />
                <Text style={styles.hintText}>
                  PIN must be exactly 4 digits. Don’t share it with anyone.
                </Text>
              </View>

              {/* Save */}
              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  (!canSave || saving) && styles.primaryBtnDisabled,
                ]}
                onPress={onSave}
                disabled={!canSave || saving}
                activeOpacity={0.9}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Save PIN</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  container: { padding: 16, paddingBottom: 28 },

  subtitle: { marginTop: 6, fontSize: 14, color: "#6B7280", lineHeight: 20 },

  card: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
  },

  label: { fontSize: 12.5, color: "#6B7280", fontWeight: "800" },

  inputWrap: {
    marginTop: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 10,
  },

  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: "#111827",
  },

  eyeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  errorText: {
    color: "#B00020",
    marginTop: 10,
    fontSize: 13,
    fontWeight: "700",
  },

  hintRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  hintText: {
    marginLeft: 8,
    color: "#6B7280",
    fontSize: 12.5,
    fontWeight: "600",
    flex: 1,
    lineHeight: 17,
  },

  primaryBtn: {
    marginTop: 16,
    height: 54,
    borderRadius: 999,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnDisabled: {
    backgroundColor: "#D1D5DB",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },

  center: { paddingVertical: 18, alignItems: "center" },
  loadingText: { marginTop: 10, color: "#6B7280", fontSize: 12.5 },
});
