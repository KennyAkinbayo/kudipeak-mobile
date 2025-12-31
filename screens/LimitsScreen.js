// tappay/screens/LimitsScreen.js
import React, { useEffect, useState, useCallback, useMemo } from "react";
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
import { useNavigation } from "@react-navigation/native";
import { getLimits, updateLimits } from "../services/limits";

const MAX_UNVERIFIED_PER_DAY = 100000; // ₦100,000
const fmt = (n) => {
  try {
    return Number(n || 0).toLocaleString();
  } catch {
    return String(n ?? "");
  }
};

export default function LimitsScreen() {
  const navigation = useNavigation();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // store as strings to match TextInput
  const [sendLimit, setSendLimit] = useState(String(MAX_UNVERIFIED_PER_DAY));
  const [cashOutLimit, setCashOutLimit] = useState(
    String(MAX_UNVERIFIED_PER_DAY)
  );

  // MVP: treat as unverified for now (later wire to real KYC flag)
  const isVerified = false;
  const maxAllowed = isVerified
    ? Number.MAX_SAFE_INTEGER
    : MAX_UNVERIFIED_PER_DAY;

  const normalizeMoneyInput = useCallback(
    (raw) => {
      // digits only
      let v = (raw ?? "").replace(/[^0-9]/g, "");

      // prevent values like 050
      v = v.replace(/^0+(?=\d)/, "");

      if (!v) return "";

      // clamp to max
      const num = Math.min(parseInt(v, 10), maxAllowed);
      return String(isNaN(num) ? "" : num);
    },
    [maxAllowed]
  );

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getLimits();

      // Support either {sendLimit, cashOutLimit} or nested shapes
      const serverSend =
        data?.sendLimit ?? data?.limits?.sendLimit ?? data?.send_limit ?? null;
      const serverCash =
        data?.cashOutLimit ??
        data?.limits?.cashOutLimit ??
        data?.cash_out_limit ??
        null;

      const s =
        serverSend === null || serverSend === undefined || serverSend === ""
          ? MAX_UNVERIFIED_PER_DAY
          : Number(serverSend);

      const c =
        serverCash === null || serverCash === undefined || serverCash === ""
          ? MAX_UNVERIFIED_PER_DAY
          : Number(serverCash);

      setSendLimit(String(Math.min(s || MAX_UNVERIFIED_PER_DAY, maxAllowed)));
      setCashOutLimit(
        String(Math.min(c || MAX_UNVERIFIED_PER_DAY, maxAllowed))
      );
    } catch (e) {
      // keep MVP resilient
      // If the endpoint fails, keep defaults
    } finally {
      setLoading(false);
    }
  }, [maxAllowed]);

  useEffect(() => {
    load();
  }, [load]);

  const sendNum = useMemo(() => Number(sendLimit || 0), [sendLimit]);
  const cashNum = useMemo(() => Number(cashOutLimit || 0), [cashOutLimit]);

  const canSave =
    !loading &&
    !saving &&
    sendNum > 0 &&
    cashNum > 0 &&
    sendNum <= maxAllowed &&
    cashNum <= maxAllowed;

  const onSave = useCallback(async () => {
    const s = Number(sendLimit || 0);
    const c = Number(cashOutLimit || 0);

    if (!s || !c) {
      Alert.alert(
        "Missing limits",
        "Send limit and cash-out limit cannot be 0."
      );
      return;
    }
    if (s > maxAllowed || c > maxAllowed) {
      Alert.alert(
        "Limit too high",
        `For unverified accounts, the maximum is ₦${fmt(maxAllowed)}.`
      );
      return;
    }

    try {
      setSaving(true);
      await updateLimits({ send: s, cashout: c });
      Alert.alert("Saved", "Limits updated successfully.");
    } catch (e) {
      Alert.alert("Error", "Could not save limits. Please try again.");
    } finally {
      setSaving(false);
    }
  }, [sendLimit, cashOutLimit, maxAllowed]);

  const onVerifyPress = useCallback(() => {
    // MVP: route can be wired later. This won't break even if screen doesn't exist.
    try {
      navigation.navigate("VerifyAccount");
    } catch (e) {
      Alert.alert("Verify account", "Verification screen is coming soon.");
    }
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Remove duplicate in-body title; stack header already shows "Limits" */}
        <Text style={styles.subtitle}>
          Set your send and cash-out limits. For unverified accounts, the
          maximum is ₦{fmt(maxAllowed)}.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Send limit</Text>
          <Text style={styles.cardHint}>
            Maximum you can send in one transfer (₦).
          </Text>

          <TextInput
            style={styles.input}
            value={sendLimit ? fmt(sendLimit) : ""}
            placeholder={fmt(MAX_UNVERIFIED_PER_DAY)}
            placeholderTextColor="#9AA0A6"
            keyboardType="number-pad"
            onChangeText={(t) => setSendLimit(normalizeMoneyInput(t))}
          />

          <Text style={styles.maxText}>Max: ₦{fmt(maxAllowed)} / day</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cash-out limit</Text>
          <Text style={styles.cardHint}>
            Maximum you can cash out in one withdrawal (₦).
          </Text>

          <TextInput
            style={styles.input}
            value={cashOutLimit ? fmt(cashOutLimit) : ""}
            placeholder={fmt(MAX_UNVERIFIED_PER_DAY)}
            placeholderTextColor="#9AA0A6"
            keyboardType="number-pad"
            onChangeText={(t) => setCashOutLimit(normalizeMoneyInput(t))}
          />

          {!isVerified && (
            <>
              <Text style={styles.infoText}>
                This is an unverified account. Limits may increase after
                verification.
              </Text>

              <TouchableOpacity onPress={onVerifyPress} activeOpacity={0.7}>
                <Text style={styles.verifyLink}>Verify account</Text>
              </TouchableOpacity>
            </>
          )}

          <Text style={styles.maxText}>Max: ₦{fmt(maxAllowed)} / day</Text>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
          onPress={onSave}
          activeOpacity={0.8}
          disabled={!canSave}
        >
          {saving ? (
            <ActivityIndicator />
          ) : (
            <Text style={styles.saveText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  container: {
    padding: 16,
    paddingBottom: 28,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  subtitle: {
    color: "#6B7280",
    fontSize: 14,
    marginBottom: 14,
    lineHeight: 20,
  },

  card: {
    backgroundColor: "#F4F4F6",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E6E7EA",
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 6,
  },
  cardHint: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    color: "#111827",
  },
  maxText: {
    marginTop: 10,
    fontSize: 13,
    color: "#6B7280",
  },
  infoText: {
    marginTop: 10,
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  verifyLink: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "700",
    color: "#16A34A",
  },

  saveBtn: {
    backgroundColor: "#18E36E",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 8,
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0B0B0C",
  },
});
