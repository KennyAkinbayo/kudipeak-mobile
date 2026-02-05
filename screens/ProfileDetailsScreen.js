// screens/ProfileDetailsScreen.js

import { useHeaderHeight } from "@react-navigation/elements";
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
import { SafeAreaView } from "react-native-safe-area-context";
import {
  checkHandleAvailability,
  getMeUser,
  updateEmail,
  updateHandle,
  updateNameSplit,
} from "../services/user";

export default function ProfileDetailsScreen() {
  const headerHeight = useHeaderHeight(); // ✅ prevents content sliding behind header

  const [initial, setInitial] = useState(null);

  // editable fields
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [firstName, setFirst] = useState("");
  const [middleName, setMiddle] = useState("");
  const [lastName, setLast] = useState("");

  // history + limits
  const [handleHistory, setHandleHistory] = useState([]);
  const [changesUsed, setChangesUsed] = useState(null);
  const [changesLimit, setChangesLimit] = useState(null);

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

  // ✅ Extract history safely (supports strings OR objects)
  const extractHandleHistory = (me) => {
    const candidates = [
      me?.handleHistory,
      me?.cashTagHistory,
      me?.cashtagHistory,
      me?.previousHandles,
      me?.previousCashTags,
      me?.previousCashtags,
      me?.handlesHistory,
    ];

    const arr = candidates.find((x) => Array.isArray(x));
    if (!Array.isArray(arr)) return [];

    return arr
      .map((item) => {
        if (typeof item === "string") return item;
        if (typeof item === "object" && item !== null) {
          return (
            item.handle ||
            item.cashTag ||
            item.cashtag ||
            item.value ||
            item.tag ||
            null
          );
        }
        return null;
      })
      .filter(Boolean);
  };

  const getCurrentHandleFromMe = (me) => {
    return normalizeHandle(me?.handle ?? me?.cashTag ?? me?.cashtag ?? "");
  };

  const buildHistoryDisplay = ({ history = [], current = "" }) => {
    const cur = normalizeHandle(current);

    // normalize, clean, de-dupe
    const cleaned = (history || [])
      .map((x) => normalizeHandle(x))
      .filter(Boolean);

    const unique = [];
    for (const t of cleaned) {
      if (!unique.includes(t)) unique.push(t);
    }

    // ensure current is included
    if (cur && !unique.includes(cur)) unique.unshift(cur);

    // ✅ sort: current first, then others
    if (cur) return [cur, ...unique.filter((t) => t !== cur)];
    return unique;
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

      // ✅ history (strings or objects)
      const hist = extractHandleHistory(me);
      setHandleHistory(hist);

      // ✅ optional "changes used" (won't break if not present)
      const used =
        me?.handleChangesUsed ??
        me?.cashTagChangesUsed ??
        me?.cashtagChangesUsed ??
        me?.handleChangeCount ??
        null;

      const limit =
        me?.handleChangeLimit ??
        me?.cashTagChangeLimit ??
        me?.cashtagChangeLimit ??
        me?.handleMaxChanges ??
        null;

      setChangesUsed(Number.isFinite(used) ? used : used);
      setChangesLimit(Number.isFinite(limit) ? limit : limit);
    } catch (e) {
      Alert.alert("Error", "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const currentHandle = useMemo(() => {
    if (!initial) return "";
    return getCurrentHandleFromMe(initial);
  }, [initial]);

  const historyDisplay = useMemo(() => {
    return buildHistoryDisplay({
      history: handleHistory,
      current: currentHandle,
    });
  }, [handleHistory, currentHandle]);

  // Live handle availability check
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!initial) return;

      const current = normalizeHandle(handle);
      const initialCurrent = normalizeHandle(
        initial.handle ?? initial.cashTag ?? initial.cashtag ?? "",
      );

      // If handle is empty, don't validate (MVP)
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
      initial.handle ?? initial.cashTag ?? initial.cashtag ?? "",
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
    // Email required + valid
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

    if (!initial) return true;

    const nextHandle = normalizeHandle(handle);
    const curHandle = normalizeHandle(
      initial.handle ?? initial.cashTag ?? initial.cashtag ?? "",
    );

    const handleIsChanging = nextHandle !== curHandle;

    if (!handleIsChanging) return true;

    // If user is changing it, require valid format (and not empty)
    if (!nextHandle) {
      Alert.alert("Invalid CashTag", "CashTag cannot be empty.");
      return false;
    }

    if (!/^[a-z0-9._-]{3,20}$/.test(nextHandle)) {
      Alert.alert(
        "Invalid CashTag",
        "Use 3–20 characters: letters, numbers, dot, underscore, or hyphen.",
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
        initial.handle ?? initial.cashTag ?? initial.cashtag ?? "",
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

  const renderHistory = () => {
    if (!historyDisplay?.length) return null;

    return (
      <View style={styles.historyCard}>
        <Text style={styles.historyTitle}>Previously used CashTags</Text>
        <Text style={styles.historySub}>
          Tap one to reuse it (only you can).
        </Text>

        <View style={styles.chipsRow}>
          {historyDisplay.map((tag) => {
            const isCurrent =
              normalizeHandle(tag) === normalizeHandle(currentHandle);

            return (
              <TouchableOpacity
                key={tag}
                activeOpacity={isCurrent ? 1 : 0.85}
                disabled={isCurrent} // ✅ current not clickable
                onPress={() => {
                  if (isCurrent) return;
                  setHandle(tag);
                }}
                style={[
                  styles.chip,
                  isCurrent ? styles.chipCurrent : styles.chipOld,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    isCurrent ? styles.chipTextCurrent : styles.chipTextOld,
                  ]}
                >
                  @{tag}
                </Text>

                {isCurrent ? (
                  <View style={styles.currentPill}>
                    <Text style={styles.currentPillText}>Current</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>

        {changesUsed != null && changesLimit != null ? (
          <Text style={styles.changesText}>
            Changes used: {String(changesUsed)}/{String(changesLimit)}
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.page} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={styles.page}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            // ✅ Top protection so header never covers the top fields
            { paddingTop: headerHeight - 220 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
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
                <Text style={[styles.meta, { color: "#059669" }]}>
                  Available
                </Text>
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

              {renderHistory()}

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

              {/* ✅ Keep these visible + disabled */}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },

  // ✅ SAME pattern as your AccountStatements/About: consistent behavior everywhere
  container: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "android" ? 96 : 48,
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

  // ✅ History card styles
  historyCard: {
    marginTop: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  historyTitle: { fontSize: 14, fontWeight: "900", color: "#111827" },
  historySub: { marginTop: 4, fontSize: 12.5, color: "#6B7280" },

  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 12,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },

  chipCurrent: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },

  chipOld: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FCD34D",
  },

  chipText: { fontWeight: "900", fontSize: 13.5 },
  chipTextCurrent: { color: "#047857" },
  chipTextOld: { color: "#92400E" },

  currentPill: {
    backgroundColor: "#10B981",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  currentPillText: { color: "#FFFFFF", fontWeight: "900", fontSize: 11.5 },

  changesText: {
    marginTop: 12,
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "800",
  },

  saveBtn: {
    backgroundColor: "#00C853",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },
  saveText: { color: "#FFFFFF", fontWeight: "900", fontSize: 16 },
});
