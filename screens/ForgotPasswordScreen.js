// screens/ForgotPasswordScreen.js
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

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const emailOk = useMemo(() => {
    const v = String(email || "")
      .trim()
      .toLowerCase();
    return v.includes("@") && v.includes(".");
  }, [email]);

  const sendCode = async () => {
    if (!emailOk) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }

    try {
      setBusy(true);

      // const API_BASE =
      //  process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.218:5000";

      const API_BASE =
        process.env.EXPO_PUBLIC_API_URL ||
        "https://tappay-backend-1.onrender.com";

      const res = await fetch(`${API_BASE}/api/auth/password/forgot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json().catch(() => ({}));

      const msg =
        data?.message ||
        "If an account exists for that email, a code was sent.";

      Alert.alert("Check your email", msg, [
        {
          text: "Continue",
          onPress: () =>
            navigation.navigate("ResetPassword", {
              email: email.trim().toLowerCase(),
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

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate("Login")}
          style={styles.backBtn}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Forgot password</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.sub}>
          Enter your email. We’ll send a 6-digit code to reset your password.
        </Text>

        <Text style={styles.label}>Email</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="mail-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!busy}
            returnKeyType="done"
            onSubmitEditing={sendCode}
          />
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, (!emailOk || busy) && { opacity: 0.5 }]}
          onPress={sendCode}
          disabled={!emailOk || busy}
          activeOpacity={0.85}
        >
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryText}>Send code</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate("Login")}
          style={{ marginTop: 18, alignSelf: "center" }}
          activeOpacity={0.85}
        >
          <Text style={styles.link}>Back to sign in</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          KudiPeak will never ask you to share your password or reset code.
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

  primaryBtn: {
    marginTop: 18,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },

  link: { color: "#16A34A", fontWeight: "900", fontSize: 13 },

  footer: {
    marginTop: 18,
    textAlign: "center",
    fontSize: 12.5,
    color: "#6B7280",
  },
});
