// tappay/screens/LoginScreen.js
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

import { loginApi, saveToken } from "../services/auth";
import { getPinStatus } from "../services/security";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      // 1) login
      const data = await loginApi({ email, password });

      // 2) store token
      await saveToken(data?.token);

      // 3) check PIN status (no duplication)
      let hasPin = true;
      try {
        hasPin = await getPinStatus(); // ✅ returns boolean
      } catch (e) {
        console.log("PIN status check failed:", e?.message || e);
        // allow access in dev if pin-status fails
        hasPin = true;
      }

      // 4) route
      if (!hasPin) {
        navigation.reset({
          index: 0,
          routes: [{ name: "PinManagement", params: { next: "MainTabs" } }],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: "MainTabs" }],
        });
      }
    } catch (e) {
      console.log("Login error:", e?.response?.data || e?.message || e);
      const msg =
        e?.response?.data?.message || e?.message || "Unable to login.";
      Alert.alert("Error", msg);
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
          <Text style={styles.title}>Sign in to TapPay</Text>

          <TextInput
            placeholder="Email"
            placeholderTextColor="#A0A0A0"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!loading}
          />

          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Password"
              placeholderTextColor="#A0A0A0"
              style={[styles.input, { paddingRight: 40, marginBottom: 0 }]}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />

            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword((p) => !p)}
              disabled={loading}
            >
              <Ionicons
                name={showPassword ? "eye-outline" : "eye-off-outline"}
                size={20}
                color="#A0A0A0"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.replace("Signup")}
            disabled={loading}
          >
            <Text style={styles.link}>Don’t have an account? Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0C" },
  centeredContent: { flexGrow: 1, justifyContent: "center", padding: 20 },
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
    marginBottom: 14,
    color: "#FFFFFF",
  },
  passwordContainer: { position: "relative", marginBottom: 14 },
  eyeButton: {
    position: "absolute",
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  button: {
    backgroundColor: "#00FF7F",
    padding: 14,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#000", fontWeight: "bold", fontSize: 16 },
  link: {
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 16,
    textDecorationLine: "underline",
  },
});
