import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { registerApi } from "../services/auth";

const isEmail = (e = "") =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e).trim().toLowerCase());

export default function SignupScreen({ navigation }) {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState(""); // optional
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onCreateAccount = async () => {
    // client validation
    if (!firstName.trim() || !lastName.trim()) {
      setError("First and last name are required.");
      return;
    }
    if (!email.trim() || !isEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password || !confirm) {
      setError("Enter password and confirm it.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    try {
      setSubmitting(true);

      // Backend expects: { email, password, firstName, middleName, lastName }
      await registerApi({
        email: email.trim().toLowerCase(),
        password,
        firstName: firstName.trim(),
        middleName: middleName.trim() || null,
        lastName: lastName.trim(),
      });

      Alert.alert("Success", "Account created. Please log in.", [
        { text: "OK", onPress: () => navigation.replace("Login") },
      ]);
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Registration failed. Please try again.";
      setError(String(msg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0A0A0A" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <Text style={styles.title}>Create your TapPay account</Text>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <TextInput
              placeholder="First Name"
              placeholderTextColor="#A0A0A0"
              style={[styles.input, { flex: 1 }]}
              value={firstName}
              onChangeText={setFirstName}
              autoCapitalize="words"
            />
            <TextInput
              placeholder="Last Name"
              placeholderTextColor="#A0A0A0"
              style={[styles.input, { flex: 1 }]}
              value={lastName}
              onChangeText={setLastName}
              autoCapitalize="words"
            />
          </View>

          <TextInput
            placeholder="Middle Name (optional)"
            placeholderTextColor="#A0A0A0"
            style={styles.input}
            value={middleName}
            onChangeText={setMiddleName}
            autoCapitalize="words"
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="#A0A0A0"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#A0A0A0"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor="#A0A0A0"
            style={styles.input}
            secureTextEntry
            value={confirm}
            onChangeText={setConfirm}
          />

          {!!error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity
            style={[styles.button, submitting && { opacity: 0.6 }]}
            onPress={onCreateAccount}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <Text
            style={styles.link}
            onPress={() => navigation.navigate("Login")}
          >
            Already have an account? Login
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24 },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    marginBottom: 20,
    textAlign: "center",
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#1C1C1E",
    color: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A2D31",
  },
  button: {
    backgroundColor: "#00C853",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    color: "#000",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "800",
  },
  link: {
    color: "#66FFA6",
    textAlign: "center",
    marginTop: 16,
    fontSize: 14,
    fontWeight: "700",
  },
  error: {
    color: "#E53935",
    marginBottom: 8,
    textAlign: "center",
    fontWeight: "700",
  },
});
