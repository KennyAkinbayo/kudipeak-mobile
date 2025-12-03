// tappay/screens/ProfileScreen.js
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { clearToken } from "../services/auth";

export default function ProfileScreen() {
  const navigation = useNavigation();

  const goManagePin = () => {
    (navigation.getParent() ?? navigation).navigate("PinManagement");
  };

  const logout = async () => {
    try {
      await clearToken();
    } catch {}
    const nav = navigation.getParent() ?? navigation;
    nav.reset({ index: 0, routes: [{ name: "Auth" }] });
  };

  const onPress = (label) => {
    switch (label) {
      case "Personal Info":
        navigation.navigate("ProfileDetails");
        return;
      case "Linked Banks":
        navigation.navigate("LinkedBanks");
        return;
      case "Limits":
        navigation.navigate("Limits");
        return;
      case "Security (PIN)":
        navigation.navigate("Security");
        return;
      case "Notifications":
        navigation.navigate("Notifications");
        return;
      case "Appearance":
        navigation.navigate("Appearance");
        return;
      case "Help & Support":
        (navigation.getParent() ?? navigation).navigate("HelpSupport");
        return;
      case "Devices":
        (navigation.getParent() ?? navigation).navigate("YourDevices");
        return;
      case "About":
        (navigation.getParent() ?? navigation).navigate("About");
        return;
      case "Logout":
        logout();
        return;
      default:
        return;
    }
  };

  const rows = [
    "Personal Info",
    "Linked Banks",
    "Limits",
    "Security (PIN)",
    "Notifications",
    "Appearance",
    "Help & Support",
    "About",
    "Devices",
    "Logout",
  ];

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
      {rows.map((label) => (
        <TouchableOpacity
          key={label}
          style={styles.row}
          onPress={() => onPress(label)}
        >
          <Text style={styles.rowText}>{label}</Text>
        </TouchableOpacity>
      ))}

      {/* Dedicated Manage PIN button */}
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
