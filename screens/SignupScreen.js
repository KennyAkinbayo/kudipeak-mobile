// tappay/screens/SignupScreen.js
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
import { Ionicons } from "@expo/vector-icons";
import { registerApi } from "../services/auth";

export default function SignupScreen({ navigation }) {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handleSignup() {
    if (!firstName || !lastName || !email || !password || !confirm) {
      Alert.alert("Missing Fields", "Please fill out all required fields.");
      return;
    }
    if (password !== confirm) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await registerApi({
        firstName,
        middleName,
        lastName,
        email,
        password,
      });

      Alert.alert("Success", "Account created successfully!", [
        {
          text: "Login",
          onPress: () => navigation.replace("Login"),
        },
      ]);
    } catch (e) {
      console.log("Registration error:", e);
      Alert.alert("Error", e?.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.centeredContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ width: "100%" }}>
          <Text style={styles.title}>Create your TapPay account</Text>

          {/* Name Fields */}
          <View style={{ flexDirection: "row", gap: 10 }}>
            <TextInput
              placeholder="First Name"
              placeholderTextColor="#A0A0A0"
              style={[styles.input, { flex: 1 }]}
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              placeholder="Last Name"
              placeholderTextColor="#A0A0A0"
              style={[styles.input, { flex: 1 }]}
              value={lastName}
              onChangeText={setLastName}
            />
          </View>

          <TextInput
            placeholder="Middle Name (optional)"
            placeholderTextColor="#A0A0A0"
            style={styles.input}
            value={middleName}
            onChangeText={setMiddleName}
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="#A0A0A0"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          {/* Password */}
          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Password"
              placeholderTextColor="#A0A0A0"
              style={[styles.input, { paddingRight: 40 }]}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword((p) => !p)}
            >
              <Ionicons
                name={showPassword ? "eye-outline" : "eye-off-outline"}
                size={20}
                color="#A0A0A0"
              />
            </TouchableOpacity>
          </View>

          {/* Confirm Password */}
          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Confirm Password"
              placeholderTextColor="#A0A0A0"
              style={[styles.input, { paddingRight: 40 }]}
              secureTextEntry={!showConfirm}
              value={confirm}
              onChangeText={setConfirm}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowConfirm((p) => !p)}
            >
              <Ionicons
                name={showConfirm ? "eye-outline" : "eye-off-outline"}
                size={20}
                color="#A0A0A0"
              />
            </TouchableOpacity>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.replace("Login")}>
            <Text style={styles.link}>Already have an account? Log in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0B0C",
  },

  // 👇 keeps the form vertically centered
  centeredContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#121315",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2A2D31",
    marginBottom: 12,
    color: "#fff",
  },
  button: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  buttonText: {
    color: "#000",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  link: {
    color: "#00FF7F",
    textAlign: "center",
    marginTop: 16,
    fontSize: 14,
  },
  passwordContainer: {
    position: "relative",
    marginBottom: 12,
  },
  eyeButton: {
    position: "absolute",
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
});
