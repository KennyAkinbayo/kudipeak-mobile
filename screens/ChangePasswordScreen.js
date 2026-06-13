// tappay/screens/ChangePasswordScreen.js
// Cash App-like (clean white) Change Password screen
// ✅ Backend logic untouched: uses changePassword({ currentPassword, newPassword })
// from ../services/security
//
// FIX: Keyboard was dismissing because the Field component was defined INSIDE the screen component,
// causing React to treat it as a new component type on each render -> TextInputs remounted -> focus lost.
// This version defines Field as a top-level component so focus stays stable.

import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { resetToAuth } from "../navigation/navigationRef";
import { api } from "../services/api"; // keeps your existing /api/user/me call (non-blocking banner)
import { clearToken } from "../services/auth";
import {
  changePassword,
  getPinStatus,
  toggleRequirePin,
} from "../services/security";

/** Stable (top-level) input field component so TextInput focus does NOT reset on every keystroke */
function PasswordField({
  label,
  value,
  onChangeText,
  placeholder,
  secure = false,
  show = false,
  onToggleShow,
  autoFocus = false,
}) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !show}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={autoFocus}
          blurOnSubmit={false}
        />
        {secure && (
          <TouchableOpacity
            onPress={onToggleShow}
            style={styles.eyeBtn}
            activeOpacity={0.85}
          >
            <Ionicons
              name={show ? "eye-off-outline" : "eye-outline"}
              size={18}
              color="#111827"
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function ChangePasswordScreen({ navigation }) {
  // data (kept from your original file; not required for password but harmless)
  const [hasPin, setHasPin] = useState(false);
  const [requirePin, setRequirePin] = useState(false);

  // ui
  const [loading, setLoading] = useState(true);
  const [savingRequire, setSavingRequire] = useState(false); // unused in MVP UI but kept
  const [bannerError, setBannerError] = useState("");

  // change password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNew, setConfirmNew] = useState("");
  const [changing, setChanging] = useState(false);

  // show/hide toggles
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setBannerError("");

    const results = await Promise.allSettled([
      getPinStatus(), // -> boolean
      api.get("/api/user/me"), // -> { data: { requirePin: boolean } }
    ]);

    const pinRes = results[0];
    if (pinRes.status === "fulfilled") {
      setHasPin(Boolean(pinRes.value));
    } else {
      setHasPin(false);
      setBannerError("Some security settings failed to load.");
    }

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

  // kept (not used on this screen now)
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

  const isValid = useMemo(() => {
    const cur = (currentPassword || "").trim();
    const np = (newPassword || "").trim();
    const cn = (confirmNew || "").trim();

    if (!cur || !np || !cn) return false;
    if (np.length < 6) return false;
    if (np !== cn) return false;
    return true;
  }, [currentPassword, newPassword, confirmNew]);

  const onChangePassword = async () => {
    // ✅ logic unchanged from your original
    if (!currentPassword || !newPassword || !confirmNew) {
      Alert.alert("Missing fields", "Fill current, new and confirm password.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert(
        "Weak password",
        "New password must be at least 6 characters.",
      );
      return;
    }
    if (newPassword !== confirmNew) {
      Alert.alert("Mismatch", "New password and confirmation do not match.");
      return;
    }

    try {
      setChanging(true);
      await changePassword({
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
      });
      // PUT /api/auth/change-password
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNew("");
      Alert.alert("Success", "Password changed successfully.");
      Alert.alert(
        "Success",
        "Password changed successfully. Please log in again.",
        [
          {
            text: "OK",
            onPress: async () => {
              try {
                await clearToken();
              } catch (e2) {
                console.log(
                  "Error clearing token after password change:",
                  e2?.message || e2,
                );
              }
              // Reset navigation stack to Auth (prevents back navigation into app)
              resetToAuth();
            },
          },
        ],
        { cancelable: false },
      );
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
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>
          Use a strong password you don’t reuse on other apps.
        </Text>

        {!!bannerError && (
          <View style={styles.banner}>
            <Ionicons name="alert-circle-outline" size={18} color="#7C2D12" />
            <Text style={styles.bannerText}>{bannerError}</Text>
          </View>
        )}

        <View style={styles.card}>
          {loading ? (
            <View style={{ paddingVertical: 18, alignItems: "center" }}>
              <ActivityIndicator />
              <Text style={{ marginTop: 10, color: "#6B7280", fontSize: 12.5 }}>
                Loading…
              </Text>
            </View>
          ) : (
            <>
              <PasswordField
                label="Current password"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password"
                secure
                show={showCurrent}
                onToggleShow={() => setShowCurrent((s) => !s)}
              />
              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
                activeOpacity={0.85}
                style={{ alignSelf: "flex-end", marginTop: 8 }}
              >
                <Text
                  style={{
                    color: "#16A34A",
                    fontWeight: "700",
                    textDecorationLine: "underline",
                  }}
                >
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              <PasswordField
                label="New password"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Minimum 6 characters"
                secure
                show={showNew}
                onToggleShow={() => setShowNew((s) => !s)}
              />

              <PasswordField
                label="Confirm new password"
                value={confirmNew}
                onChangeText={setConfirmNew}
                placeholder="Re-enter new password"
                secure
                show={showConfirm}
                onToggleShow={() => setShowConfirm((s) => !s)}
              />

              <View style={styles.hintRow}>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color="#6B7280"
                />
                <Text style={styles.hintText}>
                  Password must be at least 6 characters.
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  (!isValid || changing) && { opacity: 0.5 },
                ]}
                onPress={onChangePassword}
                disabled={!isValid || changing}
                activeOpacity={0.85}
              >
                {changing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Update password</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>

        <Text style={styles.footerNote}>
          kudiPeak will never ask you to share your password.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  scroll: { flex: 1, backgroundColor: "#FFFFFF" },
  container: { padding: 16, paddingBottom: 28 },

  subtitle: { fontSize: 14, color: "#6B7280", lineHeight: 20 },

  banner: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#FED7AA",
    backgroundColor: "#FFF7ED",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  bannerText: {
    flex: 1,
    color: "#7C2D12",
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: "600",
  },

  card: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
  },

  label: { fontSize: 12.5, color: "#6B7280", fontWeight: "700" },

  inputWrap: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 10,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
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

  hintRow: {
    marginTop: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  hintText: { color: "#6B7280", fontSize: 12.5, fontWeight: "600" },

  primaryBtn: {
    marginTop: 16,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },

  footerNote: {
    marginTop: 14,
    fontSize: 12.5,
    color: "#6B7280",
    textAlign: "center",
  },
});
