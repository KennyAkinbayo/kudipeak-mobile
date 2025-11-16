// tappay/screens/SecurityScreen.js
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { api } from "../services/api"; // <-- for /api/user/me
import {
  getPinStatus,
  toggleRequirePin,
  changePassword,
} from "../services/security";

export default function SecurityScreen() {
  // data
  const [hasPin, setHasPin] = useState(false);
  const [requirePin, setRequirePin] = useState(false);

  // ui
  const [loading, setLoading] = useState(true);
  const [savingRequire, setSavingRequire] = useState(false);
  const [bannerError, setBannerError] = useState(""); // <-- non-blocking error

  // change password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNew, setConfirmNew] = useState("");
  const [changing, setChanging] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setBannerError("");

    const results = await Promise.allSettled([
      getPinStatus(), // -> boolean
      api.get("/api/user/me"), // -> { data: { requirePin: boolean } }
    ]);

    // PIN status
    const pinRes = results[0];
    if (pinRes.status === "fulfilled") {
      setHasPin(Boolean(pinRes.value));
    } else {
      setHasPin(false);
      setBannerError("Some security settings failed to load.");
    }

    // requirePin
    const meRes = results[1];
    if (meRes.status === "fulfilled") {
      const rp = !!meRes.value?.data?.requirePin;
      setRequirePin(rp);
    } else {
      setRequirePin(false);
      setBannerError("Some security settings failed to load.");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onToggleRequire = async (next) => {
    try {
      setSavingRequire(true);
      const result = await toggleRequirePin(next); // PATCH /api/user/pin/require
      setRequirePin(!!result?.requirePin);
    } catch {
      Alert.alert("Error", "Could not update PIN requirement.");
    } finally {
      setSavingRequire(false);
    }
  };

  const onChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmNew) {
      Alert.alert("Missing fields", "Fill current, new and confirm password.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert(
        "Weak password",
        "New password must be at least 6 characters."
      );
      return;
    }
    if (newPassword !== confirmNew) {
      Alert.alert("Mismatch", "New password and confirmation do not match.");
      return;
    }

    try {
      setChanging(true);
      await changePassword({ currentPassword, newPassword }); // PUT /api/auth/change-password
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNew("");
      Alert.alert("Success", "Password changed successfully.");
    } catch (e) {
      const msg =
        e?.response?.data?.error || e?.message || "Failed to change password.";
      Alert.alert("Error", msg);
    } finally {
      setChanging(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0B0B0C" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Security</Text>

        {/* Inline, non-blocking banner instead of modal alert */}
        {!!bannerError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{bannerError}</Text>
          </View>
        )}

        {loading ? (
          <View style={{ paddingVertical: 20 }}>
            <ActivityIndicator color="#00C853" />
          </View>
        ) : (
          <>
            {/* PIN section */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>PIN Settings</Text>

              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.label}>Require PIN to send/cash out</Text>
                  <Text style={styles.meta}>
                    {hasPin
                      ? "Toggle whether a PIN is required for transfers and cash outs."
                      : "You don’t have a PIN set yet. Set one in Manage PIN."}
                  </Text>
                </View>

                {savingRequire ? (
                  <ActivityIndicator color="#00C853" />
                ) : (
                  <Switch
                    value={requirePin}
                    onValueChange={onToggleRequire}
                    disabled={!hasPin}
                    thumbColor={requirePin ? "#00FF7F" : "#E7E7E7"}
                    trackColor={{ true: "#174E39", false: "#2A2D31" }}
                  />
                )}
              </View>

              <TouchableOpacity
                style={styles.linkBtn}
                onPress={() =>
                  Alert.alert(
                    "Tip",
                    "Use Profile → Manage PIN to create or change your PIN."
                  )
                }
              >
                <Text style={styles.linkText}>Manage PIN</Text>
              </TouchableOpacity>
            </View>

            {/* Change password */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Change Password</Text>

              <Text style={styles.inputLabel}>Current Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter current password"
                placeholderTextColor="#8B939E"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>New Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter new password (min 6 chars)"
                placeholderTextColor="#8B939E"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Confirm New Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Re-enter new password"
                placeholderTextColor="#8B939E"
                value={confirmNew}
                onChangeText={setConfirmNew}
                secureTextEntry
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={[styles.primaryBtn, changing && { opacity: 0.6 }]}
                onPress={onChangePassword}
                disabled={changing}
                activeOpacity={0.85}
              >
                {changing ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text style={styles.primaryBtnText}>Update Password</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { color: "#FFF", fontSize: 20, fontWeight: "900", marginBottom: 12 },

  errorBanner: {
    backgroundColor: "#3A1212",
    borderColor: "#5A1C1C",
    borderWidth: 1,
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
  errorText: { color: "#FF6B6B", fontWeight: "700" },

  card: {
    backgroundColor: "#121315",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#26282C",
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 10,
  },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: { color: "#E6E6E6", fontSize: 14, fontWeight: "700" },
  meta: { color: "#9AA0A6", fontSize: 12, marginTop: 4 },

  linkBtn: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#1C1D20",
    borderWidth: 1,
    borderColor: "#2E3237",
    marginTop: 12,
  },
  linkText: { color: "#E6E6E6", fontWeight: "800", fontSize: 12 },

  inputLabel: { color: "#B8BFC6", fontSize: 12, marginTop: 8, marginBottom: 6 },
  input: {
    backgroundColor: "#1A1B1E",
    color: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#26282C",
  },

  primaryBtn: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  primaryBtnText: { color: "#000", fontWeight: "900", fontSize: 16 },
});
