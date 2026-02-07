// tappay/screens/ResetPinScreen.js
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { resetPinWithCode } from "../services/security";

export default function ResetPinScreen({ navigation, route }) {
  const next = route?.params?.next;
  const emailFromRoute = route?.params?.email || "";

  const emailLabel = useMemo(() => {
    const v = String(emailFromRoute || "")
      .trim()
      .toLowerCase();
    return v && v.includes("@") ? v : "your email";
  }, [emailFromRoute]);

  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const onlyDigits = (t, max) =>
    String(t || "")
      .replace(/[^\d]/g, "")
      .slice(0, max);

  const codeOk = useMemo(() => /^\d{6}$/.test(code), [code]);
  const pinOk = useMemo(() => /^\d{4}$/.test(pin), [pin]);
  const matchOk = useMemo(
    () => pin === confirm && confirm.length > 0,
    [pin, confirm],
  );

  const canSubmit = codeOk && pinOk && matchOk && !busy;

  const submit = async () => {
    if (!canSubmit) return;

    try {
      setBusy(true);

      // ✅ AUTH-BOUND: backend uses logged-in userId, not email
      await resetPinWithCode({
        code: String(code).trim(),
        newPin: String(pin).trim(),
      });

      Alert.alert("Success", "Your PIN has been reset.", [
        {
          text: "Continue",
          onPress: () => {
            // After reset, go to PinManagement; it will show Current PIN now (hasPin=true).
            // If you want a “set-only” mode, we can add route param later.
            navigation.reset({
              index: 0,
              routes: [
                {
                  name: "PinManagement",
                  params: { next: next || "MainTabs" },
                },
              ],
            });
          },
        },
      ]);
    } catch (e) {
      Alert.alert("Error", e?.message || "Could not reset PIN.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.safeTop} />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            activeOpacity={0.85}
            disabled={busy}
          >
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reset PIN</Text>
          <View style={{ width: 42 }} />
        </View>

        <Text style={styles.title}>Enter your code</Text>
        <Text style={styles.sub}>
          We sent a 6-digit code to{" "}
          <Text style={styles.subStrong}>{emailLabel}</Text>.
        </Text>

        <Text style={styles.label}>6-digit code</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="key-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={(t) => setCode(onlyDigits(t, 6))}
            placeholder="123456"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            editable={!busy}
          />
        </View>

        <Text style={styles.label}>New PIN</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="lock-closed-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            value={pin}
            onChangeText={(t) => setPin(onlyDigits(t, 4))}
            placeholder="4 digits"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            secureTextEntry
            editable={!busy}
          />
        </View>

        <Text style={styles.label}>Confirm new PIN</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="lock-closed-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={(t) => setConfirm(onlyDigits(t, 4))}
            placeholder="Re-enter PIN"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            secureTextEntry
            editable={!busy}
            onSubmitEditing={submit}
          />
        </View>

        {confirm.length > 0 && !matchOk ? (
          <Text style={styles.helperBad}>PINs do not match.</Text>
        ) : null}

        <TouchableOpacity
          style={[styles.primaryBtn, !canSubmit && { opacity: 0.5 }]}
          onPress={submit}
          disabled={!canSubmit}
          activeOpacity={0.85}
        >
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryText}>Update PIN</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footer}>
          Never share your PIN or reset code with anyone.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  safeTop: {
    height: Platform.OS === "android" ? (StatusBar.currentHeight || 0) + 8 : 8,
    backgroundColor: "#FFFFFF",
  },

  content: { padding: 16, paddingBottom: 28 },

  headerRow: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 15.5,
    fontWeight: "900",
    color: "#111827",
  },

  title: { fontSize: 26, fontWeight: "900", color: "#111827" },
  sub: { marginTop: 6, fontSize: 13.5, color: "#6B7280", lineHeight: 18 },
  subStrong: { color: "#111827", fontWeight: "900" },

  label: { marginTop: 16, fontSize: 12.5, color: "#6B7280", fontWeight: "800" },

  inputWrap: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    fontSize: 15,
    color: "#111827",
  },

  helperBad: {
    marginTop: 10,
    fontSize: 12.5,
    color: "#B91C1C",
    fontWeight: "700",
  },

  primaryBtn: {
    marginTop: 18,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },

  footer: {
    marginTop: 18,
    textAlign: "center",
    fontSize: 12.5,
    color: "#6B7280",
  },
});
