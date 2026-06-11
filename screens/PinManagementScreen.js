// tappay/screens/PinManagementScreen.js
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getPinStatus, setPin } from "../services/security";

export default function PinManagementScreen({ navigation, route }) {
  const next = route?.params?.next; // optional continuation route
  const mode = route?.params?.mode; // "reset" | "setup" | undefined
  const isResetMode = mode === "reset";
  const isSetupMode = mode === "setup";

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

  useEffect(() => {
    // Only block back navigation during forced flows
    if (!isSetupMode && !isResetMode) return;

    const sub = navigation.addListener("beforeRemove", (e) => {
      // Allow programmatic resets
      if (e.data.action?.type === "RESET") return;

      e.preventDefault();
    });

    return sub;
  }, [navigation, isSetupMode, isResetMode]);

  const pinsMatch = useMemo(() => newPin === confirmPin, [newPin, confirmPin]);

  const shouldAskCurrentPin = useMemo(() => {
    // If user already has a PIN, normally we require currentPin...
    // BUT in reset mode, we intentionally skip current PIN.
    if (isResetMode) return false;
    return hasPin;
  }, [hasPin, isResetMode]);

  const canSave = useMemo(() => {
    if (saving || loading) return false;

    if (!/^\d{4}$/.test(newPin)) return false;
    if (!/^\d{4}$/.test(confirmPin)) return false;
    if (!pinsMatch) return false;

    if (shouldAskCurrentPin && !/^\d{4}$/.test(currentPin)) return false;

    return true;
  }, [
    saving,
    loading,
    shouldAskCurrentPin,
    currentPin,
    newPin,
    confirmPin,
    pinsMatch,
  ]);

  const safeExit = () => {
    const redirectTo = route?.params?.redirectTo;

    // 🔥 If we were redirected from AddCash / Send / Withdraw
    if (redirectTo) {
      navigation.replace(redirectTo);
      return;
    }

    // Normal behavior
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.reset({
      index: 0,
      routes: [{ name: "Security" }],
    });
  };

  const onSave = async () => {
    if (!canSave) return;

    try {
      setSaving(true);

      await setPin({
        currentPin: shouldAskCurrentPin ? currentPin : undefined,
        newPin,
      });

      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");

      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);

      Alert.alert(
        isSetupMode ? "PIN set" : "PIN updated",
        isSetupMode
          ? "Your PIN is ready. Keep it private."
          : "Your PIN has been updated successfully.",
        [
          {
            text: "Continue",
            onPress: () => {
              // Forced flows should always end at a clean destination (single stack)
              if (isSetupMode || isResetMode || next) {
                navigation.reset({
                  index: 0,
                  routes: [{ name: next || "MainTabs" }],
                });
                return;
              }

              // Normal usage: just exit back
              safeExit();
            },
          },
        ],
      );
    } catch (e) {
      const msg =
        e?.response?.data?.error || e?.message || "Failed to save PIN.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  const goForgotPin = () => {
    // Since backend is auth-bound now, you don't need email input.
    navigation.navigate("ForgotPin", { next: next || "PinManagement" });
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* ✅ Always-visible top bar */}
      <View style={styles.topBar}>
        {isSetupMode || isResetMode ? (
          <View style={{ width: 42 }} />
        ) : (
          <TouchableOpacity
            onPress={safeExit}
            style={styles.topBtn}
            activeOpacity={0.85}
          >
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
        )}

        <Text style={styles.topTitle}>
          {isSetupMode ? "Set PIN" : "Manage PIN"}
        </Text>

        <View style={{ width: 42 }} />
      </View>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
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
              {/* Current PIN (only if needed) */}
              {shouldAskCurrentPin && (
                <View style={{ marginTop: 10 }}>
                  <View style={styles.rowHeader}>
                    <Text style={styles.label}>Current PIN</Text>

                    {/* Forgot PIN only makes sense when we require current PIN */}
                    <TouchableOpacity
                      onPress={goForgotPin}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.forgotLink}>Forgot PIN?</Text>
                    </TouchableOpacity>
                  </View>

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
                <Text style={styles.label}>
                  {isResetMode ? "New PIN" : "New PIN"}
                </Text>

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

                {confirmPin.length > 0 && !pinsMatch ? (
                  <Text style={styles.errorText}>PINs do not match.</Text>
                ) : null}
              </View>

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

  // ✅ Top bar
  topBar: {
    height: 56,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  topBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "900",
    color: "#111827",
  },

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

  rowHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  label: { fontSize: 12.5, color: "#6B7280", fontWeight: "800" },
  forgotLink: { color: "#16A34A", fontWeight: "900", fontSize: 13 },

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
  primaryBtnDisabled: { backgroundColor: "#D1D5DB" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },

  center: { paddingVertical: 18, alignItems: "center" },
  loadingText: { marginTop: 10, color: "#6B7280", fontSize: 12.5 },
});
