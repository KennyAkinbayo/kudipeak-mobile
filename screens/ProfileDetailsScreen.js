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
} from "../services/user";

export default function ProfileDetailsScreen() {
  // remote data snapshot (for dirty checks)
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
  const [handleStatus, setHandleStatus] = useState(null); // 'ok' | 'taken' | 'historical' | 'invalid' | 'same' | 'revert'

  const normalizeHandle = (v = "") =>
    String(v)
      .trim()
      .replace(/^[@$]+/, "")
      .toLowerCase();

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const me = await getMeUser(); // /api/user/me
      // me: { email, handle, firstName, middleName, lastName, ... }
      setInitial(me);
      setEmail(me?.email || "");
      setHandle(me?.handle || "");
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

  // Live handle availability check (debounced-ish)
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!initial) return;
      const current = normalizeHandle(handle);
      const initialCurrent = normalizeHandle(initial.handle || "");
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
        // API returns { ok: boolean, reason?: 'revert'|'historical'|'taken'|'invalid'|'same' }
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
  }, [handle, initial?.handle]);

  const dirty = useMemo(() => {
    if (!initial) return false;
    const h = normalizeHandle(handle);
    const h0 = normalizeHandle(initial.handle || "");
    return (
      h !== h0 ||
      (firstName || "") !== (initial.firstName || "") ||
      (middleName || "") !== (initial.middleName || "") ||
      (lastName || "") !== (initial.lastName || "")
    );
  }, [initial, handle, firstName, middleName, lastName]);

  const validate = () => {
    if (!firstName.trim()) {
      Alert.alert("Missing first name", "Please enter your first name.");
      return false;
    }
    if (!lastName.trim()) {
      Alert.alert("Missing last name", "Please enter your last name.");
      return false;
    }
    const h = normalizeHandle(handle);
    if (!/^[a-z0-9._-]{3,20}$/.test(h)) {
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
      const curHandle = normalizeHandle(initial.handle || "");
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
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Failed to save your changes.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0B0B0C" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Personal Info</Text>

        {loading ? (
          <View style={{ paddingVertical: 24 }}>
            <ActivityIndicator color="#00C853" />
          </View>
        ) : (
          <>
            {/* EMAIL (read-only) */}
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              value={email}
              editable={false}
              placeholder="kehinde@example.com"
              placeholderTextColor="#8B939E"
            />

            {/* HANDLE */}
            <Text style={styles.label}>CashTag (handle)</Text>
            <View style={styles.handleRow}>
              <Text style={styles.handleAt}>@</Text>
              <TextInput
                style={[styles.input, styles.handleInput]}
                value={handle}
                onChangeText={setHandle}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="yourtag"
                placeholderTextColor="#8B939E"
                maxLength={20}
              />
            </View>
            {handleStatus === "ok" && (
              <Text style={[styles.meta, { color: "#66FFA6" }]}>Available</Text>
            )}
            {handleStatus === "revert" && (
              <Text style={[styles.meta, { color: "#66FFA6" }]}>
                Available (this was your previous tag)
              </Text>
            )}
            {handleStatus === "same" && (
              <Text style={styles.meta}>Unchanged</Text>
            )}
            {handleStatus === "taken" && (
              <Text style={[styles.meta, { color: "#FF6B6B" }]}>
                Already taken
              </Text>
            )}
            {handleStatus === "historical" && (
              <Text style={[styles.meta, { color: "#FFB74D" }]}>
                Reserved (used by another account before)
              </Text>
            )}
            {handleStatus === "invalid" && (
              <Text style={[styles.meta, { color: "#FF6B6B" }]}>
                Invalid format
              </Text>
            )}

            {/* NAMES */}
            <Text style={styles.label}>First name</Text>
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirst}
              placeholder="First name"
              placeholderTextColor="#8B939E"
              autoCapitalize="words"
            />

            <Text style={styles.label}>Middle name (optional)</Text>
            <TextInput
              style={styles.input}
              value={middleName}
              onChangeText={setMiddle}
              placeholder="Middle name"
              placeholderTextColor="#8B939E"
              autoCapitalize="words"
            />

            <Text style={styles.label}>Last name</Text>
            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLast}
              placeholder="Last name"
              placeholderTextColor="#8B939E"
              autoCapitalize="words"
            />

            {/* Phone / Address placeholders (disabled for now) */}
            <Text style={styles.label}>Phone (coming soon)</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              editable={false}
              placeholder="Not set"
              placeholderTextColor="#8B939E"
            />

            <Text style={styles.label}>Address (coming soon)</Text>
            <TextInput
              style={[styles.input, styles.textarea, styles.inputDisabled]}
              editable={false}
              placeholder="Not set"
              placeholderTextColor="#8B939E"
              multiline
            />

            <TouchableOpacity
              style={[styles.saveBtn, (saving || !dirty) && { opacity: 0.6 }]}
              disabled={saving || !dirty}
              onPress={onSave}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#000" />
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
  container: { padding: 16 },
  title: { color: "#FFF", fontSize: 20, fontWeight: "900", marginBottom: 12 },

  label: { color: "#B8BFC6", fontSize: 12, marginBottom: 6, marginTop: 8 },
  meta: { color: "#9AA0A6", fontSize: 12, marginTop: 4 },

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
  inputDisabled: {
    opacity: 0.7,
  },
  textarea: { height: 90, textAlignVertical: "top" },

  handleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  handleAt: {
    color: "#9AA0A6",
    marginRight: 6,
    fontWeight: "900",
    fontSize: 16,
  },
  handleInput: { flex: 1 },

  saveBtn: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },
  saveText: { color: "#000", fontWeight: "900", fontSize: 16 },
});
