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

import { resendVerificationApi, verifyEmailApi } from "../services/auth";

export default function EmailVerificationScreen({ route, navigation }) {
  const email = route?.params?.email || "";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const fromLogin = route?.params?.fromLogin || false;

  const cleanCode = useMemo(() => {
    return String(code || "")
      .replace(/\D/g, "")
      .slice(0, 6);
  }, [code]);

  const canSubmit = cleanCode.length === 6 && !loading;

  async function handleVerify() {
    if (!email) {
      Alert.alert("Missing Email", "Please register again.");
      navigation.replace("Signup");
      return;
    }

    if (cleanCode.length !== 6) {
      Alert.alert("Invalid Code", "Please enter the 6-digit code.");
      return;
    }

    try {
      setLoading(true);

      const res = await verifyEmailApi({
        email,
        code: cleanCode,
      });

      Alert.alert(
        "Email Verified",
        res?.message || "Your email has been verified successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.replace("Login"),
          },
        ],
      );
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.message ||
        "Unable to verify email.";

      Alert.alert("Verification Failed", msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    try {
      setResending(true);

      const res = await resendVerificationApi(email);

      Alert.alert(
        "Verification Code Sent",
        res?.message || "A new verification code has been sent.",
      );
    } catch (e) {
      Alert.alert(
        "Unable to Send Code",
        e?.response?.data?.error || "Please try again.",
      );
    } finally {
      setResending(false);
    }
  }
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <View style={styles.safeTop} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            onPress={() => {
              if (fromLogin) {
                navigation.replace("Login");
              } else {
                navigation.replace("Signup");
              }
            }}
            activeOpacity={0.85}
            style={styles.backBtn}
            disabled={loading}
          >
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
        </View>

        <View style={{ width: "100%" }}>
          <Text style={styles.title}>Verify your email</Text>

          <Text style={styles.subtitle}>
            Enter the 6-digit code we sent to:
          </Text>

          <Text style={styles.emailText}>{email}</Text>

          <TextInput
            placeholder="6-digit code"
            placeholderTextColor="#8A8A8A"
            style={styles.input}
            value={cleanCode}
            onChangeText={(value) => {
              const digits = String(value || "")
                .replace(/\D/g, "")
                .slice(0, 6);
              setCode(digits);
            }}
            editable={!loading}
            keyboardType="number-pad"
            maxLength={6}
            returnKeyType="done"
            onSubmitEditing={handleVerify}
          />

          <TouchableOpacity
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            onPress={handleVerify}
            disabled={!canSubmit}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>Verify Email</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleResend}
            disabled={resending}
            style={{ marginTop: 12 }}
          >
            <Text
              style={{
                textAlign: "center",
                color: "#00C853",
                fontWeight: "700",
              }}
            >
              {resending ? "Sending..." : "Resend Code"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.replace("Login")}
            disabled={loading}
            style={{ marginTop: 16 }}
            activeOpacity={0.85}
          >
            <Text style={styles.link}>Already verified? Log in</Text>
          </TouchableOpacity>
        </View>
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

  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    paddingBottom: 28,
  },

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

  title: {
    color: "#000",
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 6,
  },

  subtitle: {
    color: "#444",
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 18,
  },

  emailText: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 18,
  },

  input: {
    backgroundColor: "#F2F2F2",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 12,
    color: "#000",
    fontSize: 20,
    letterSpacing: 4,
    textAlign: "center",
  },

  button: {
    backgroundColor: "#00C853",
    paddingVertical: 16,
    borderRadius: 999,
    marginTop: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonDisabled: {
    backgroundColor: "#E5E5E5",
  },

  buttonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "800",
  },

  link: {
    color: "#000",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
