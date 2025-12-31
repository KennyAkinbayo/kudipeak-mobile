// screens/ProfileDetailsScreen.js
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import {
  getMeUser,
  updateNameSplit,
  checkHandleAvailability,
  updateHandle,
  updateEmail,
} from "../services/user";

export default function ProfileDetailsScreen() {
  const [initial, setInitial] = useState(null);

  // editable fields
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [firstName, setFirst] = useState("");
  const [middleName, setMiddle] = useState("");
  const [lastName, setLast] = useState("");

  // ui state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [handleStatus, setHandleStatus] = useState(null);

  const normalizeHandle = (v = "") =>
    String(v)
      .trim()
      .replace(/^[@$]+/, "")
      .toLowerCase();

  const normalizeEmail = (v = "") =>
    String(v || "")
      .trim()
      .toLowerCase();

  const isValidEmail = (v = "") => {
    const x = normalizeEmail(v);
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
  };

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const me = await getMeUser(); // { email, handle, ... }

      setInitial(me);
      setEmail(me?.email || "");

      // ✅ populate handle reliably (supports different backend keys)
      const h = me?.handle ?? me?.cashTag ?? me?.cashtag ?? "";
      setHandle(h || "");

      setFirst(me?.firstName || "");
      setMiddle(me?.middleName || "");
      setLast(me?.lastName || "");
      setHandleStatus(null);
    } catch (e) {
      Alert.alert("Error", "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Live handle availability check
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!initial) return;

      const current = normalizeHandle(handle);
      const initialCurrent = normalizeHandle(
        initial.handle ?? initial.cashTag ?? initial.cashtag ?? ""
      );

      // ✅ If handle is empty, don't validate (MVP)
      if (!current) {
        setHandleStatus(null);
        return;
      }

      if (current === initialCurrent) {
        setHandleStatus("same");
        return;
      }

      try {
        const res = await checkHandleAvailability(current);
        if (!mounted) return;

        if (res.ok) {
          setHandleStatus(res.reason === "revert" ? "revert" : "ok");
        } else {
          setHandleStatus(res.reason || "invalid");
        }
      } catch {
        if (mounted) setHandleStatus(null);
      }
    })();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle, initial?.handle, initial?.cashTag, initial?.cashtag]);

  const dirty = useMemo(() => {
    if (!initial) return false;

    const e = normalizeEmail(email);
    const e0 = normalizeEmail(initial.email || "");

    const h = normalizeHandle(handle);
    const h0 = normalizeHandle(
      initial.handle ?? initial.cashTag ?? initial.cashtag ?? ""
    );

    return (
      e !== e0 ||
      h !== h0 ||
      (firstName || "") !== (initial.firstName || "") ||
      (middleName || "") !== (initial.middleName || "") ||
      (lastName || "") !== (initial.lastName || "")
    );
  }, [initial, email, handle, firstName, middleName, lastName]);

  const validate = () => {
    // ✅ Email required + valid
    if (!normalizeEmail(email)) {
      Alert.alert("Missing email", "Please enter your email.");
      return false;
    }
    if (!isValidEmail(email)) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return false;
    }

    // Names required
    if (!firstName.trim()) {
      Alert.alert("Missing first name", "Please enter your first name.");
      return false;
    }
    if (!lastName.trim()) {
      Alert.alert("Missing last name", "Please enter your last name.");
      return false;
    }

    // ✅ Only validate CashTag if user is CHANGING it (or entering one)
    if (!initial) return true;

    const nextHandle = normalizeHandle(handle);
    const curHandle = normalizeHandle(
      initial.handle ?? initial.cashTag ?? initial.cashtag ?? ""
    );

    const handleIsChanging = nextHandle !== curHandle;

    // If it's not changing, don’t block save
    if (!handleIsChanging) return true;

    // If user is changing it, require a valid format (and not empty)
    if (!nextHandle) {
      Alert.alert("Invalid CashTag", "CashTag cannot be empty.");
      return false;
    }

    if (!/^[a-z0-9._-]{3,20}$/.test(nextHandle)) {
      Alert.alert(
        "Invalid CashTag",
        "Use 3–20 characters: letters, numbers, dot, underscore, or hyphen."
      );
      return false;
    }

    if (
      handleStatus &&
      ["taken", "historical", "invalid"].includes(handleStatus)
    ) {
      const map = {
        taken: "That CashTag is already taken.",
        historical: "That CashTag was used before and is reserved.",
        invalid: "That CashTag format is invalid.",
      };
      Alert.alert("CashTag not available", map[handleStatus]);
      return false;
    }

    return true;
  };

  const onSave = async () => {
    if (!initial) return;
    if (!validate()) return;

    const updates = [];
    try {
      setSaving(true);

      // 0) Email (only if changed)
      const e = normalizeEmail(email);
      const e0 = normalizeEmail(initial.email || "");
      if (e !== e0) {
        await updateEmail({
          email: e,
          firstName,
          middleName,
          lastName,
        });

        updates.push("Email");
      }

      // 1) Names (only if changed)
      if (
        (firstName || "") !== (initial.firstName || "") ||
        (middleName || "") !== (initial.middleName || "") ||
        (lastName || "") !== (initial.lastName || "")
      ) {
        await updateNameSplit({
          firstName: firstName.trim(),
          middleName: middleName.trim() ? middleName.trim() : null,
          lastName: lastName.trim(),
        });
        updates.push("Name");
      }

      // 2) Handle (only if changed)
      const nextHandle = normalizeHandle(handle);
      const curHandle = normalizeHandle(
        initial.handle ?? initial.cashTag ?? initial.cashtag ?? ""
      );
      if (nextHandle !== curHandle) {
        await updateHandle(nextHandle);
        updates.push("CashTag");
      }

      await load();
      if (updates.length) {
        Alert.alert("Saved", `${updates.join(" & ")} updated successfully.`);
      } else {
        Alert.alert("No changes", "There was nothing to update.");
      }
    } catch (e) {
      const status = e?.response?.status;
      const rawMsg = e?.response?.data?.error || e?.message || "";
      const msgLower = String(rawMsg).toLowerCase();

      // ✅ Email taken detection
      if (
        status === 409 ||
        (msgLower.includes("email") &&
          (msgLower.includes("already") ||
            msgLower.includes("in use") ||
            msgLower.includes("exists") ||
            msgLower.includes("taken")))
      ) {
        Alert.alert("Email not available", "That email is already in use.");
        return;
      }

      Alert.alert("Error", rawMsg || "Failed to save your changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Optional: remove duplicate title if header already says Personal Info */}
        <Text style={styles.title}>Personal Info</Text>

        {loading ? (
          <View style={{ paddingVertical: 24 }}>
            <ActivityIndicator color="#00C853" />
          </View>
        ) : (
          <>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              editable={!saving}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="you@example.com"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>CashTag (handle)</Text>
            <View style={styles.handleRow}>
              <Text style={styles.handleAt}>@</Text>
              <TextInput
                style={[styles.input, styles.handleInput]}
                value={handle}
                onChangeText={setHandle}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!saving}
                placeholder="yourtag"
                placeholderTextColor="#9CA3AF"
                maxLength={20}
              />
            </View>

            {handleStatus === "ok" && (
              <Text style={[styles.meta, { color: "#059669" }]}>Available</Text>
            )}
            {handleStatus === "revert" && (
              <Text style={[styles.meta, { color: "#059669" }]}>
                Available (this was your previous tag)
              </Text>
            )}
            {handleStatus === "same" && (
              <Text style={styles.meta}>Unchanged</Text>
            )}
            {handleStatus === "taken" && (
              <Text style={[styles.meta, { color: "#DC2626" }]}>
                Already taken
              </Text>
            )}
            {handleStatus === "historical" && (
              <Text style={[styles.meta, { color: "#B45309" }]}>
                Reserved (used before)
              </Text>
            )}
            {handleStatus === "invalid" && (
              <Text style={[styles.meta, { color: "#DC2626" }]}>
                Invalid format
              </Text>
            )}

            <Text style={styles.label}>First name</Text>
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirst}
              placeholder="First name"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="words"
              editable={!saving}
            />

            <Text style={styles.label}>Middle name (optional)</Text>
            <TextInput
              style={styles.input}
              value={middleName}
              onChangeText={setMiddle}
              placeholder="Middle name"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="words"
              editable={!saving}
            />

            <Text style={styles.label}>Last name</Text>
            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLast}
              placeholder="Last name"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="words"
              editable={!saving}
            />

            <Text style={styles.label}>Phone (coming soon)</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              editable={false}
              placeholder="Not set"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>Address (coming soon)</Text>
            <TextInput
              style={[styles.input, styles.textarea, styles.inputDisabled]}
              editable={false}
              placeholder="Not set"
              placeholderTextColor="#9CA3AF"
              multiline
            />

            <TouchableOpacity
              style={[styles.saveBtn, (saving || !dirty) && { opacity: 0.6 }]}
              disabled={saving || !dirty}
              onPress={onSave}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  container: { padding: 16 },
  title: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 12,
  },

  label: { color: "#6B7280", fontSize: 12, marginBottom: 6, marginTop: 8 },
  meta: { color: "#6B7280", fontSize: 12, marginTop: 4 },

  input: {
    backgroundColor: "#F3F4F6",
    color: "#111827",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  inputDisabled: { opacity: 0.7 },
  textarea: { height: 90, textAlignVertical: "top" },

  handleRow: { flexDirection: "row", alignItems: "center" },
  handleAt: {
    color: "#6B7280",
    marginRight: 6,
    fontWeight: "900",
    fontSize: 16,
  },
  handleInput: { flex: 1 },

  saveBtn: {
    backgroundColor: "#00C853",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },
  saveText: { color: "#FFFFFF", fontWeight: "900", fontSize: 16 },
});
