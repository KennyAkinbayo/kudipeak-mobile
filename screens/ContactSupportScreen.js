import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function ContactSupportScreen() {
  const appName = "kudiPeak";
  const supportEmail = "support@kudipeak.com"; // placeholder
  const supportPhone = "+234 080 000 0000"; // placeholder

  const openMail = async () => {
    const url = `mailto:${supportEmail}?subject=${encodeURIComponent(
      `${appName} Support`
    )}`;
    try {
      const can = await Linking.canOpenURL(url);
      if (!can) throw new Error();
      await Linking.openURL(url);
    } catch {
      Alert.alert("Email", supportEmail);
    }
  };

  const openPhone = async () => {
    const url = `tel:${supportPhone.replace(/\s+/g, "")}`;
    try {
      const can = await Linking.canOpenURL(url);
      if (!can) throw new Error();
      await Linking.openURL(url);
    } catch {
      Alert.alert("Phone", supportPhone);
    }
  };

  const Row = ({ icon, title, subtitle, onPress }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={18} color="#111827" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>{title}</Text>
          {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Contact support</Text>
      <Text style={styles.subtitle}>Choose the fastest option.</Text>

      <View style={styles.card}>
        <Row
          icon="mail-outline"
          title="Email"
          subtitle={supportEmail}
          onPress={openMail}
        />
        <View style={styles.divider} />
        <Row
          icon="call-outline"
          title="Phone"
          subtitle={supportPhone}
          onPress={openPhone}
        />
      </View>

      <Text style={styles.note}>
        MVP note: Live chat is coming later. Email is recommended for now.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF", padding: 16 },
  title: { fontSize: 28, fontWeight: "800", color: "#111827" },
  subtitle: { marginTop: 6, fontSize: 14, color: "#6B7280" },
  card: {
    marginTop: 16,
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
    justifyContent: "space-between",
  },
  left: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
  rowSubtitle: { marginTop: 2, fontSize: 12.5, color: "#6B7280" },
  divider: { height: 1, backgroundColor: "#E5E7EB" },
  note: {
    marginTop: 16,
    fontSize: 12.5,
    color: "#6B7280",
    textAlign: "center",
  },
});
