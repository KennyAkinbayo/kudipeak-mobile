// tappay/screens/NotificationScreen.js
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Switch,
  ScrollView,
  Alert,
} from "react-native";
import {
  getNotificationSettings,
  updateNotificationSettings,
} from "../services/notifications";

export default function NotificationScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // toggles
  const [txIncoming, setTxIncoming] = useState(true);
  const [txOutgoing, setTxOutgoing] = useState(true);
  const [txFailed, setTxFailed] = useState(true);
  const [security, setSecurity] = useState(true);
  const [marketing, setMarketing] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const s = await getNotificationSettings();

      setTxIncoming(s?.txIncoming ?? true);
      setTxOutgoing(s?.txOutgoing ?? true);
      setTxFailed(s?.txFailed ?? true);
      setSecurity(s?.security ?? true);
      setMarketing(s?.marketing ?? false);
    } catch (e) {
      Alert.alert("Error", "Unable to load notification settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onSave = async () => {
    try {
      setSaving(true);
      await updateNotificationSettings({
        txIncoming,
        txOutgoing,
        txFailed,
        security,
        marketing,
      });
      Alert.alert("Saved", "Notification preferences updated.");
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Failed to save notification settings.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  const renderRow = (label, description, value, onChange) => (
    <View style={styles.row} key={label}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={styles.label}>{label}</Text>
        {!!description && <Text style={styles.meta}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        thumbColor={value ? "#00FF7F" : "#E7E7E7"}
        trackColor={{ true: "#174E39", false: "#2A2D31" }}
      />
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#0B0B0C" }}
      contentContainerStyle={styles.container}
    >
      <Text style={styles.title}>Notifications</Text>

      {loading ? (
        <View style={{ paddingVertical: 20 }}>
          <ActivityIndicator color="#00C853" />
        </View>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Transaction alerts</Text>

            {renderRow(
              "Money received",
              "When someone sends money to your TapPay wallet.",
              txIncoming,
              setTxIncoming
            )}

            {renderRow(
              "Money sent",
              "When your transfer to another user is completed.",
              txOutgoing,
              setTxOutgoing
            )}

            {renderRow(
              "Failed transactions",
              "When a send, cash-out or funding fails.",
              txFailed,
              setTxFailed
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Security</Text>

            {renderRow(
              "Security alerts",
              "PIN changes, password updates and suspicious activity.",
              security,
              setSecurity
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Other</Text>

            {renderRow(
              "Promotions & updates",
              "Product news, offers and announcements.",
              marketing,
              setMarketing
            )}
          </View>

          <View
            style={[styles.saveBtn, (saving || loading) && { opacity: 0.6 }]}
          >
            <Text
              style={styles.saveBtnText}
              onPress={saving || loading ? undefined : onSave}
            >
              {saving ? "Saving..." : "Save Preferences"}
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#121315",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#26282C",
    marginBottom: 14,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  label: { color: "#E6E6E6", fontSize: 14, fontWeight: "700" },
  meta: { color: "#9AA0A6", fontSize: 12, marginTop: 2 },
  saveBtn: {
    backgroundColor: "#00FF7F",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnText: {
    color: "#000",
    fontWeight: "900",
    fontSize: 16,
  },
});
