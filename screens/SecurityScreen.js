// tappay/screens/SecurityScreen.js
// Cash App-like Security hub (MVP)
// - No PIN toggle (PIN is always required for transfers/cash-outs)
// - Routes to Manage PIN + Change Password
// - 2FA is a placeholder (Coming soon)

import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  Alert,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function SecurityScreen() {
  const navigation = useNavigation();
  const safeExit = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: "MainTabs" }],
      });
    }
  };

  const go = (routeName) => {
    try {
      navigation.navigate(routeName);
    } catch (e) {
      Alert.alert("Coming soon", "This screen is not available yet.");
    }
  };

  const Row = ({ icon, title, subtitle, onPress, rightText, disabled }) => (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={disabled ? undefined : onPress}
      style={[styles.row, disabled && { opacity: 0.55 }]}
    >
      <View style={styles.rowLeft}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={18} color="#0B0F14" />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>{title}</Text>
          {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
        </View>
      </View>

      <View style={styles.rowRight}>
        {!!rightText && <Text style={styles.rightText}>{rightText}</Text>}
        <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
      </View>
    </TouchableOpacity>
  );

  const Divider = () => <View style={styles.divider} />;

  return (
    <View style={styles.screen}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={safeExit}
          style={styles.topBtn}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={22} color="#0B0F14" />
        </TouchableOpacity>

        <Text style={styles.topTitle}>Security</Text>

        <View style={{ width: 42 }} />
      </View>

      {/* Prevent top status icons from overlapping content on Android */}
      <View style={styles.safeTop} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>
          Your PIN is required to authorize all transfers and cash-outs on
          kudiPeak.
        </Text>

        <View style={styles.card}>
          <Row
            icon="key-outline"
            title="Manage PIN"
            subtitle="Change your transaction PIN (required for transfers)."
            onPress={() => go("PinManagement")}
          />
          <Divider />
          <Row
            icon="lock-closed-outline"
            title="Change password"
            subtitle="Update your login password."
            onPress={() => go("ChangePassword")}
          />
          <Divider />
          <Row
            icon="shield-checkmark-outline"
            title="Two‑factor authentication"
            subtitle="Extra security for your account (coming soon)."
            onPress={() => go("TwoFactor")}
            disabled
          />
        </View>

        <View style={styles.noteBox}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color="#0B0F14"
          />
          <Text style={styles.noteText}>
            kudiPeak will never ask you to share your PIN or password.
          </Text>
        </View>

        <View style={{ height: 18 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },

  safeTop: {
    height:
      Platform.OS === "android" ? (StatusBar.currentHeight || 0) + 10 : 10,
    backgroundColor: "#FFFFFF",
  },

  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { paddingHorizontal: 16, paddingBottom: 24 },

  subtitle: { fontSize: 14, color: "#6B7280", lineHeight: 20 },

  card: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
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

  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  rowTitle: { fontSize: 15, fontWeight: "800", color: "#0B0F14" },
  rowSubtitle: {
    marginTop: 2,
    fontSize: 12.5,
    color: "#6B7280",
    lineHeight: 18,
  },

  rowRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  rightText: { fontSize: 13, color: "#6B7280" },

  divider: { height: 1, backgroundColor: "#E5E7EB" },

  noteBox: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  noteText: { flex: 1, fontSize: 12.5, color: "#6B7280", lineHeight: 18 },
  topBar: {
    height: 56,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  topBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "900",
    color: "#0B0F14",
  },
});
