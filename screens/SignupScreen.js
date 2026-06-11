// tappay/screens/SignupScreen.js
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
import { registerApi } from "../services/auth";

export default function SignupScreen({ navigation }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const cleaned = useMemo(() => {
    const f = firstName.trim();
    const l = lastName.trim();
    const e = email.trim().toLowerCase();
    return { f, l, e };
  }, [firstName, lastName, email]);

  const emailLooksValid = useMemo(() => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned.e);
  }, [cleaned.e]);

  const passwordLooksValid = useMemo(() => password.length >= 8, [password]);

  const passwordsMatch = useMemo(
    () => password === confirm,
    [password, confirm],
  );

  const canSubmit = useMemo(() => {
    return (
      !loading &&
      cleaned.f.length > 0 &&
      cleaned.l.length > 0 &&
      emailLooksValid &&
      passwordLooksValid &&
      confirm.length > 0 &&
      passwordsMatch
    );
  }, [
    loading,
    cleaned.f,
    cleaned.l,
    emailLooksValid,
    passwordLooksValid,
    confirm.length,
    passwordsMatch,
  ]);

  async function handleSignup() {
    if (!cleaned.f || !cleaned.l || !cleaned.e || !password || !confirm) {
      Alert.alert("Missing Fields", "Please fill out all required fields.");
      return;
    }
    if (!emailLooksValid) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }
    if (!passwordLooksValid) {
      Alert.alert("Weak Password", "Password must be at least 8 characters.");
      return;
    }
    if (!passwordsMatch) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      // ✅ KEEP ORIGINAL BACKEND CALLS
      await registerApi({
        firstName: cleaned.f,
        lastName: cleaned.l,
        email: cleaned.e,
        password,
      });
      /*
      Alert.alert(
        "Signup Complete",
        "Account created. Please log in to continue and set your Cash PIN.",
        [
          {
            text: "OK",
            onPress: () => navigation.replace("Login"),
          },
        ],
      ); */
      navigation.replace("EmailVerification", {
        email: cleaned.e,
      });
    } catch (e) {
      console.log("Registration error:", e);
      const msg =
        e?.response?.data?.message || e?.message || "Unable to create account.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      {/* Safe top spacing like LoginScreen */}
      <View style={styles.safeTop} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ✅ Chime-style back arrow */}
        <View style={styles.topRow}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Onboarding")}
            activeOpacity={0.85}
            style={styles.backBtn}
            disabled={loading}
          >
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
        </View>

        <View style={{ width: "100%" }}>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>
            Sign up with your email. You’ll set your Cash PIN after you log in.
          </Text>

          <TextInput
            placeholder="First name"
            placeholderTextColor="#8A8A8A"
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
            editable={!loading}
            autoCapitalize="words"
            returnKeyType="next"
          />

          <TextInput
            placeholder="Last name"
            placeholderTextColor="#8A8A8A"
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
            editable={!loading}
            autoCapitalize="words"
            returnKeyType="next"
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="#8A8A8A"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            autoCapitalize="none"
            keyboardType="email-address"
            returnKeyType="next"
          />

          <View style={styles.passwordWrap}>
            <TextInput
              placeholder="Password (min 8 chars)"
              placeholderTextColor="#8A8A8A"
              style={[styles.input, { paddingRight: 44, marginBottom: 0 }]}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowPassword((p) => !p)}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#6B6B6B"
              />
            </TouchableOpacity>
          </View>

          <View style={[styles.passwordWrap, { marginTop: 12 }]}>
            <TextInput
              placeholder="Confirm password"
              placeholderTextColor="#8A8A8A"
              style={[styles.input, { paddingRight: 44, marginBottom: 0 }]}
              secureTextEntry={!showConfirm}
              value={confirm}
              onChangeText={setConfirm}
              editable={!loading}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowConfirm((p) => !p)}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Ionicons
                name={showConfirm ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#6B6B6B"
              />
            </TouchableOpacity>
          </View>

          {confirm.length > 0 && !passwordsMatch ? (
            <Text style={styles.errorText}>Passwords do not match.</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            onPress={handleSignup}
            disabled={!canSubmit}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>Create account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.replace("Login")}
            disabled={loading}
            style={{ marginTop: 16 }}
            activeOpacity={0.85}
          >
            <Text style={styles.link}>Already have an account? Log in</Text>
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

  // NEW: arrow row like LoginScreen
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
    marginBottom: 18,
    lineHeight: 18,
  },
  input: {
    backgroundColor: "#F2F2F2",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 12,
    color: "#000",
    fontSize: 16,
  },
  passwordWrap: {
    position: "relative",
  },
  eyeBtn: {
    position: "absolute",
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  errorText: {
    color: "#B00020",
    marginTop: 10,
    fontSize: 13,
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
