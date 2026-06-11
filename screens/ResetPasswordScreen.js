// screens/ResetPasswordScreen.js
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

export default function ResetPasswordScreen({ navigation, route }) {
  const emailFromRoute = route?.params?.email || "";
  const [email] = useState(
    String(emailFromRoute || "")
      .trim()
      .toLowerCase(),
  );

  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const codeOk = useMemo(() => /^\d{6}$/.test(code), [code]);
  const pwOk = useMemo(() => pw.length >= 6, [pw]);
  const matchOk = useMemo(
    () => pw === confirm && confirm.length > 0,
    [pw, confirm],
  );

  const canSubmit = codeOk && pwOk && matchOk && !busy;

  const reset = async () => {
    if (!canSubmit) return;

    try {
      setBusy(true);

      //const API_BASE =
      //process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.218:5000";

      const API_BASE =
        process.env.EXPO_PUBLIC_API_URL ||
        "https://tappay-backend-1.onrender.com";

      const res = await fetch(`${API_BASE}/api/auth/password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code: String(code).trim(),
          newPassword: pw,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        Alert.alert("Error", data?.error || "Could not reset password.");
        return;
      }

      Alert.alert("Done", "Password updated. Please sign in.", [
        { text: "OK", onPress: () => navigation.replace("Login") },
      ]);
    } catch (e) {
      Alert.alert(
        "Error",
        e?.message ||
          "Network error. Make sure your phone and computer are on the same Wi-Fi.",
      );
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

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reset password</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Enter your code</Text>
        <Text style={styles.sub}>
          We sent a 6-digit code to {email || "your email"}.
        </Text>

        <Text style={styles.label}>6-digit code</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="key-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={(t) =>
              setCode(String(t).replace(/[^\d]/g, "").slice(0, 6))
            }
            placeholder="123456"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            editable={!busy}
          />
        </View>

        <Text style={styles.label}>New password</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="lock-closed-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            value={pw}
            onChangeText={setPw}
            placeholder="Minimum 6 characters"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            editable={!busy}
          />
        </View>

        <Text style={styles.label}>Confirm new password</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="lock-closed-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Re-enter password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            editable={!busy}
            onSubmitEditing={reset}
          />
        </View>

        {!pwOk && pw.length > 0 ? (
          <Text style={styles.helperBad}>
            Password must be at least 6 characters.
          </Text>
        ) : null}

        {confirm.length > 0 && !matchOk ? (
          <Text style={styles.helperBad}>Passwords do not match.</Text>
        ) : null}

        <TouchableOpacity
          style={[styles.primaryBtn, !canSubmit && { opacity: 0.5 }]}
          onPress={reset}
          disabled={!canSubmit}
          activeOpacity={0.85}
        >
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryText}>Update password</Text>
          )}
        </TouchableOpacity>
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

  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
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
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },

  content: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 24, fontWeight: "900", color: "#111827" },
  sub: { marginTop: 6, fontSize: 13.5, color: "#6B7280", lineHeight: 18 },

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
    marginTop: 8,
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
});
