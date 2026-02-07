// tappay/screens/ForgotPinScreen.js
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
  TouchableOpacity,
  View,
} from "react-native";
import { requestPinResetCode } from "../services/security";

export default function ForgotPinScreen({ navigation, route }) {
  // optional: pass email from Security screen so we can display it
  const emailFromRoute = route?.params?.email || "";
  const next = route?.params?.next;

  const emailLabel = useMemo(() => {
    const v = String(emailFromRoute || "")
      .trim()
      .toLowerCase();
    return v && v.includes("@") ? v : "your account email";
  }, [emailFromRoute]);

  const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    try {
      setBusy(true);

      // ✅ AUTH-BOUND: backend sends to logged-in user's email on file
      const data = await requestPinResetCode();

      const msg = data?.message || "If an account exists, a code was sent.";

      Alert.alert("Check your email", msg, [
        {
          text: "Continue",
          onPress: () =>
            navigation.navigate("ResetPin", {
              next,
              email: emailFromRoute, // display-only (optional)
            }),
        },
      ]);
    } catch (e) {
      Alert.alert("Error", e?.message || "Could not request code.");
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
          <Text style={styles.headerTitle}>Forgot PIN</Text>
          <View style={{ width: 42 }} />
        </View>

        <Text style={styles.title}>Reset your PIN</Text>
        <Text style={styles.sub}>
          We’ll send a 6-digit code to{" "}
          <Text style={styles.subStrong}>{emailLabel}</Text>.
        </Text>

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color="#16A34A"
            />
          </View>
          <Text style={styles.infoText}>
            For security, PIN reset is tied to your account. You can’t enter a
            different email here.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, busy && { opacity: 0.6 }]}
          onPress={sendCode}
          disabled={busy}
          activeOpacity={0.85}
        >
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryText}>Send code</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footer}>
          KudiPeak will never ask you to share your PIN or reset code.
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

  infoCard: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(22,163,74,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    marginLeft: 10,
    flex: 1,
    color: "#374151",
    fontSize: 12.8,
    fontWeight: "700",
    lineHeight: 17,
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
