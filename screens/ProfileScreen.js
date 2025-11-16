// screens/ProfileScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { clearToken } from "../services/auth";

export default function ProfileScreen() {
  const navigation = useNavigation();

  const goManagePin = () => {
    // If Profile is inside a Tab, navigate on the parent (root) stack
    (navigation.getParent() ?? navigation).navigate("PinManagement");
  };

  const logout = async () => {
    try {
      await clearToken();
    } catch {}
    // Reset the *root* navigator back to Auth
    const nav = navigation.getParent() ?? navigation;
    nav.reset({ index: 0, routes: [{ name: "Auth" }] });
  };

  const onPress = (label) => {
    if (label === "Edit Profile") {
      navigation.navigate("ProfileDetails");
      return;
    }
    if (label === "Security (PIN)") {
      navigation.navigate("Security");
      return;
    }
    if (label === "Linked Banks") {
      navigation.navigate("LinkedBanks");
      return;
    }
    if (label === "Security (PIN)") return goManagePin();
    if (label === "Limits") {
      navigation.navigate("Limits"); // ⬅️ Our new screen
      return;
    }
    if (label === "Logout") return logout();
    Alert.alert(label, `${label} pressed`);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require("../assets/logo/logo.png")}
          style={styles.avatar}
        />
        <View>
          <Text style={styles.name}>Kehinde A.</Text>
          <Text style={styles.meta}>kehinde@example.com</Text>
          <Text style={styles.meta}>+234 800 000 0000</Text>
        </View>
      </View>

      {/* Rows */}
      {[
        "Edit Profile",
        "Linked Banks",
        "Limits",
        "Security (PIN)",
        "Help & Support",
        "About",
        "Logout",
      ].map((label) => (
        <TouchableOpacity
          key={label}
          style={styles.row}
          onPress={() => onPress(label)}
        >
          <Text style={styles.rowText}>{label}</Text>
        </TouchableOpacity>
      ))}

      {/* Optional dedicated Manage PIN button (kept if you want it visible) */}
      <TouchableOpacity
        style={styles.pinBtn}
        onPress={goManagePin}
        activeOpacity={0.85}
      >
        <Text style={styles.pinBtnText}>Manage PIN</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0A0A", padding: 16 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, marginRight: 12 },
  name: { color: "#FFFFFF", fontSize: 18, fontWeight: "700" },
  meta: { color: "#A0A0A0", fontSize: 12 },
  row: {
    backgroundColor: "#1C1C1E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  rowText: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },

  pinBtn: {
    backgroundColor: "#1C1D20",
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  pinBtnText: { color: "#FFF", fontWeight: "700", textAlign: "center" },
});
