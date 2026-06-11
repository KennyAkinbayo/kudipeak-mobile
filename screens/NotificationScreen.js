// tappay/screens/NotificationScreen.js
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  getNotificationSettings,
  updateNotificationSettings,
} from "../services/notifications";

export default function NotificationScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // settings state
  const [txIncoming, setTxIncoming] = useState(true);
  const [txOutgoing, setTxOutgoing] = useState(true);
  const [txFailed, setTxFailed] = useState(true);
  const [security, setSecurity] = useState(true);
  const [marketing, setMarketing] = useState(false);

  // snapshot from DB to know if user changed anything
  const [initial, setInitial] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const s = await getNotificationSettings();

      const normalized = {
        txIncoming: s?.txIncoming ?? true,
        txOutgoing: s?.txOutgoing ?? true,
        txFailed: s?.txFailed ?? true,
        security: s?.security ?? true,
        marketing: s?.marketing ?? false,
      };

      setTxIncoming(normalized.txIncoming);
      setTxOutgoing(normalized.txOutgoing);
      setTxFailed(normalized.txFailed);
      setSecurity(normalized.security);
      setMarketing(normalized.marketing);

      setInitial(normalized);
    } catch (e) {
      Alert.alert("Error", "Unable to load notification settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const current = useMemo(
    () => ({ txIncoming, txOutgoing, txFailed, security, marketing }),
    [txIncoming, txOutgoing, txFailed, security, marketing],
  );

  const isDirty = useMemo(() => {
    if (!initial) return false;
    return (
      initial.txIncoming !== current.txIncoming ||
      initial.txOutgoing !== current.txOutgoing ||
      initial.txFailed !== current.txFailed ||
      initial.security !== current.security ||
      initial.marketing !== current.marketing
    );
  }, [initial, current]);

  const onSave = async () => {
    try {
      setSaving(true);
      const saved = await updateNotificationSettings(current);

      const normalized = {
        txIncoming: saved?.txIncoming ?? current.txIncoming,
        txOutgoing: saved?.txOutgoing ?? current.txOutgoing,
        txFailed: saved?.txFailed ?? current.txFailed,
        security: saved?.security ?? current.security,
        marketing: saved?.marketing ?? current.marketing,
      };

      setTxIncoming(normalized.txIncoming);
      setTxOutgoing(normalized.txOutgoing);
      setTxFailed(normalized.txFailed);
      setSecurity(normalized.security);
      setMarketing(normalized.marketing);

      setInitial(normalized);
      Alert.alert("Saved", "Notification preferences updated.");
    } catch (e) {
      Alert.alert("Error", "Unable to save notification settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.subtitle}>
        Choose what you want to be notified about. Alerts are sent by email for
        now.
      </Text>

      <Section title="Transactions">
        <Row
          icon="arrow-down-circle-outline"
          title="Incoming money"
          subtitle="Get notified by email when you receive money."
          value={txIncoming}
          onValueChange={setTxIncoming}
        />
        <Divider />
        <Row
          icon="arrow-up-circle-outline"
          title="Outgoing money"
          subtitle="Get notified by email when you send money."
          value={txOutgoing}
          onValueChange={setTxOutgoing}
        />
        <Divider />
        <Row
          icon="alert-circle-outline"
          title="Failed transactions"
          subtitle="Get notified by email when a transfer fails."
          value={txFailed}
          onValueChange={setTxFailed}
        />
      </Section>

      <Section title="Security">
        <Row
          icon="shield-checkmark-outline"
          title="Security alerts"
          subtitle="Login or sensitive account actions (email alerts)."
          value={security}
          onValueChange={setSecurity}
        />
      </Section>

      <Section title="Updates">
        <Row
          icon="sparkles-outline"
          title="Product updates"
          subtitle="New features and improvements."
          value={marketing}
          onValueChange={setMarketing}
        />
      </Section>

      <TouchableOpacity
        style={[styles.saveBtn, (!isDirty || saving) && styles.saveBtnDisabled]}
        onPress={onSave}
        disabled={!isDirty || saving}
        activeOpacity={0.85}
      >
        <Text style={styles.saveBtnText}>
          {saving ? "Saving…" : "Save changes"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.note}>
        {!isDirty
          ? "Your preferences are up to date."
          : "You have unsaved changes."}
      </Text>
    </ScrollView>
  );
}

/* ---------- UI components ---------- */

function Section({ title, children }) {
  return (
    <View style={{ marginTop: 18 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({ icon, title, subtitle, value, onValueChange }) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={18} color="#16A34A" />
      </View>

      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}

        <View style={styles.channelsRow}>
          <View style={styles.channelOn}>
            <Ionicons name="mail-outline" size={14} color="#16A34A" />
            <Text style={styles.channelTextOn}>Email</Text>
          </View>
          <View style={styles.channelOff}>
            <Ionicons name="call-outline" size={14} color="#9CA3AF" />
            <Text style={styles.channelTextOff}>Phone/SMS (soon)</Text>
          </View>
        </View>
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#E5E7EB", true: "#86EFAC" }}
        thumbColor={value ? "#16A34A" : "#F3F4F6"}
      />
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 16, paddingBottom: 28 },

  center: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: { marginTop: 10, color: "#6B7280", fontSize: 13 },

  subtitle: { marginTop: 6, fontSize: 14, color: "#6B7280", lineHeight: 20 },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 8,
  },

  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },

  row: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#D1FAE5",
    marginRight: 10,
  },

  rowTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
  rowSubtitle: { marginTop: 3, fontSize: 12.5, color: "#6B7280" },

  channelsRow: { marginTop: 8, flexDirection: "row", gap: 8 },

  channelOn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#D1FAE5",
  },
  channelOff: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  channelTextOn: { color: "#166534", fontSize: 12, fontWeight: "800" },
  channelTextOff: { color: "#6B7280", fontSize: 12, fontWeight: "700" },

  divider: { height: 1, backgroundColor: "#E5E7EB" },

  saveBtn: {
    marginTop: 18,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnDisabled: { opacity: 0.45 },
  saveBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },

  note: {
    marginTop: 12,
    fontSize: 12.5,
    color: "#6B7280",
    textAlign: "center",
  },
});
