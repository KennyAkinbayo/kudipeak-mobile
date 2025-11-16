import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { loginApi, saveToken } from "../services/auth";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const onSignIn = async () => {
    setErr("");
    if (!email || !password) {
      setErr("Email and password are required.");
      return;
    }
    try {
      setLoading(true);
      const data = await loginApi({ email, password });
      const token = data?.token;
      if (!token) throw new Error("No token returned from server");
      await saveToken(token);
      navigation.replace("MainTabs");
    } catch (e) {
      console.log("Login error details:", e.message, e.code, e.config?.baseURL);

      setErr(e?.response?.data?.message || e.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign in to TapPay</Text>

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

      {!!err && <Text style={styles.error}>{err}</Text>}

      <TouchableOpacity
        style={styles.button}
        onPress={onSignIn}
        activeOpacity={0.7}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign In</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.link} onPress={() => navigation.navigate("Signup")}>
        Don’t have an account? Sign Up
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 24,
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#1C1C1E",
    color: "#FFFFFF",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  button: {
    backgroundColor: "#00C853",
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center",
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  link: { color: "#66FFA6", textAlign: "center", marginTop: 16 },
  error: { color: "#E53935", marginBottom: 8, textAlign: "center" },
});
