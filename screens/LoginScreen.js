// tappay/screens/LoginScreen.js
// Cash App-like (clean white) Sign In screen
// ✅ Backend logic untouched: uses loginApi({ email, password }) and saveToken(token)

import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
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

import { loginApi, saveToken } from "../services/auth";
import { getPinStatus } from "../services/security";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Inline error message instead of generic alerts
  const [error, setError] = useState("");

  const passwordOk = password.length >= 6;
  const emailOk = useMemo(() => {
    const v = email.trim();
    // very light check for MVP (not strict RFC)
    return v.includes("@") && v.includes(".");
  }, [email]);

  const canSubmit = emailOk && passwordOk && !loading;

  const humanError = (e) => {
    // Try to use backend message if present, otherwise provide a friendly default.
    const msg =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      e?.message ||
      "";

    // If backend returns generic axios 400 message, show clearer text.
    if (!msg || msg.toLowerCase().includes("status code 400")) {
      return "Invalid email or password.";
    }
    return msg;
  };

  const handleLogin = async () => {
    if (!emailOk) {
      setError("Enter a valid email address.");
      return;
    }
    if (!passwordOk) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // ✅ KEEP ORIGINAL BACKEND CALLS
      const res = await loginApi({ email: email.trim(), password });
      const token = res?.token || res?.data?.token;

      if (!token) {
        setError("Login failed. Please try again.");
        return;
      }

      await saveToken(token);
      let hasPin = false;
      try {
        hasPin = await getPinStatus();
      } catch {
        hasPin = false;
      }

      if (!hasPin) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: "PinManagement",
              params: {
                mode: "setup",
                next: "MainTabs",
              },
            },
          ],
        });
        return;
      }

      navigation.reset({
        index: 0,
        routes: [{ name: "MainTabs" }],
      });
    } catch (e) {
      setError(humanError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.safeTop} />

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ✅ Chime-style back arrow row */}
        <View style={styles.topRow}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Onboarding")}
            activeOpacity={0.85}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
        </View>
        {/* Title only (no subtitle, no avatar) */}
        <View style={styles.headerBlock}>
          <Text style={styles.title}>Sign in</Text>
        </View>
        {!!error && (
          <>
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
              <Text style={styles.errorText}>{error}</Text>
            </View>

            {error?.includes("verify your email") && (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("EmailVerification", {
                    email: email.trim(),
                    fromLogin: true,
                  })
                }
                style={{
                  marginTop: 10,
                  marginBottom: 10,
                }}
              >
                <Text
                  style={{
                    textAlign: "center",
                    color: "#16A34A",
                    fontWeight: "700",
                    textDecorationLine: "underline",
                  }}
                >
                  Verify Email
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={18} color="#6B7280" />
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (error) setError("");
              }}
              placeholder="you@example.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />
          </View>
          {!emailOk && email.length > 0 && (
            <Text style={styles.helperBad}>Enter a valid email.</Text>
          )}

          <Text style={[styles.label, { marginTop: 14 }]}>Password</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#6B7280" />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (error) setError("");
              }}
              placeholder="Minimum 6 characters"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((s) => !s)}
              style={styles.eyeBtn}
              activeOpacity={0.85}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color="#111827"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.helperRow}>
            <Ionicons
              name={
                passwordOk ? "checkmark-circle" : "information-circle-outline"
              }
              size={16}
              color={passwordOk ? "#16A34A" : "#6B7280"}
            />
            <Text
              style={[styles.helperText, passwordOk && { color: "#16A34A" }]}
            >
              {passwordOk
                ? "Password length looks good."
                : "Password must be at least 6 characters."}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, !canSubmit && { opacity: 0.45 }]}
            onPress={handleLogin}
            disabled={!canSubmit}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Sign in</Text>
            )}
          </TouchableOpacity>

          <View style={styles.linksRow}>
            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotPassword")}
              activeOpacity={0.85}
            >
              <Text style={styles.link}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.replace("Signup")}
              activeOpacity={0.85}
            >
              <Text style={styles.link}>Create account</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.footer}>
          kudiPeak will never ask you to share your password.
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

  container: { padding: 16, paddingBottom: 28 },

  // NEW: top row for arrow (Chime-like)
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },

  // NEW: header block (no subtitle/avatar)
  headerBlock: {
    marginBottom: 14,
  },

  title: { fontSize: 28, fontWeight: "900", color: "#111827" },

  errorBanner: {
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    color: "#B91C1C",
    fontSize: 12.8,
    lineHeight: 18,
    fontWeight: "700",
  },

  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "#FFFFFF",
  },

  label: { fontSize: 12.5, color: "#6B7280", fontWeight: "800" },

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
  eyeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  helperBad: {
    marginTop: 6,
    fontSize: 12.5,
    color: "#B91C1C",
    fontWeight: "700",
  },

  helperRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  helperText: { fontSize: 12.5, color: "#6B7280", fontWeight: "700" },

  primaryBtn: {
    marginTop: 16,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },

  linksRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  link: { color: "#16A34A", fontWeight: "900", fontSize: 12.8 },

  footer: {
    marginTop: 14,
    textAlign: "center",
    fontSize: 12.5,
    color: "#6B7280",
  },
});
