// screens/ProfileScreen.js
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  StatusBar,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { meApi, clearToken } from "../services/auth";
import * as ImagePicker from "expo-image-picker";
import { uploadProfilePhoto } from "../services/profile";

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [photoUrl, setPhotoUrl] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function loadMe() {
    try {
      const me = await meApi();

      const first = me?.firstName?.trim();
      const last = me?.lastName?.trim();

      if (first || last) {
        setName([first, last].filter(Boolean).join(" "));
      } else if (me?.name) {
        setName(me.name);
      } else if (me?.email) {
        setName(me.email.split("@")[0]);
      }

      if (me?.email) setEmail(me.email);
      if (me?.phone) setPhone(me.phone);

      // ✅ this is the key for persistence:
      setPhotoUrl(me?.photoUrl || null);
    } catch (e) {
      console.log("Failed to load profile:", e?.message ?? e);
    }
  }

  useEffect(() => {
    loadMe();
  }, []);

  const initials = useMemo(() => {
    const base = name || email;
    if (!base) return "";
    return base
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [name, email]);

  const goManagePin = () => {
    (navigation.getParent() ?? navigation).navigate("PinManagement");
  };

  const actuallyLogout = async () => {
    try {
      await clearToken();
    } catch {}
    const nav = navigation.getParent() ?? navigation;
    nav.reset({ index: 0, routes: [{ name: "Auth" }] });
  };

  const confirmLogout = () => {
    Alert.alert(
      "Log out",
      "Are you sure you want to log out of TapPay on this device?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log out", style: "destructive", onPress: actuallyLogout },
      ]
    );
  };

  const goBackToMoney = () => {
    const parent = navigation.getParent();
    if (parent) parent.navigate("Money");
  };

  const handleRowPress = (key) => {
    switch (key) {
      case "personal":
        navigation.navigate("ProfileDetails");
        return;
      case "banks":
        navigation.navigate("LinkedBanks");
        return;
      case "limits":
        navigation.navigate("Limits");
        return;
      case "security":
        navigation.navigate("Security");
        return;
      case "notifications":
        navigation.navigate("Notifications");
        return;
      case "appearance":
        navigation.navigate("Appearance");
        return;
      case "help":
        navigation.navigate("HelpSupport");
        return;
      case "about":
        navigation.navigate("About");
        return;
      case "logout":
        confirmLogout();
        return;
      default:
        return;
    }
  };

  const rows = [
    { key: "personal", label: "Personal Info", icon: "person-outline" },
    { key: "banks", label: "Linked Banks", icon: "business-outline" },
    { key: "limits", label: "Limits", icon: "scale-outline" },
    {
      key: "security",
      label: "Security (PIN)",
      icon: "shield-checkmark-outline",
    },
    {
      key: "notifications",
      label: "Notifications",
      icon: "notifications-outline",
    },
    { key: "appearance", label: "Appearance", icon: "color-palette-outline" },
    { key: "help", label: "Help & Support", icon: "help-circle-outline" },
    { key: "about", label: "About", icon: "information-circle-outline" },
    { key: "logout", label: "Logout", icon: "log-out-outline", isLogout: true },
  ];

  const pickAndUpload = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed", "Please allow access to photos.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"], // ✅ fixes deprecation warning
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (result.canceled) return;

      const uri = result.assets?.[0]?.uri;
      if (!uri) return;

      setUploading(true);
      const res = await uploadProfilePhoto(uri); // expects { photoUrl }
      if (res?.photoUrl) setPhotoUrl(res.photoUrl);

      // Optional: refresh profile from server
      // await loadMe();
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || "Upload failed.";
      Alert.alert("Error", msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={goBackToMoney}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.avatarWrapper}
              activeOpacity={0.85}
              onPress={pickAndUpload}
              disabled={uploading}
            >
              <View style={styles.avatarCircle}>
                {photoUrl ? (
                  <Image
                    source={{ uri: photoUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Text style={styles.avatarInitials}>{initials}</Text>
                )}
              </View>

              <View style={styles.avatarBadge}>
                {uploading ? (
                  <ActivityIndicator size="small" color="#111827" />
                ) : (
                  <Ionicons name="camera-outline" size={16} color="#111827" />
                )}
              </View>
            </TouchableOpacity>

            <View style={{ flexShrink: 1 }}>
              <Text style={styles.name}>{name}</Text>
              {!!email && <Text style={styles.meta}>{email}</Text>}
              {!!phone && <Text style={styles.meta}>{phone}</Text>}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Account &amp; settings</Text>

          <View style={styles.rowsContainer}>
            {rows.map((row) => (
              <TouchableOpacity
                key={row.key}
                style={[styles.row, row.isLogout && styles.logoutRow]}
                activeOpacity={0.85}
                onPress={() => handleRowPress(row.key)}
              >
                <View style={styles.rowLeft}>
                  <Ionicons
                    name={row.icon}
                    size={20}
                    color={row.isLogout ? "#DC2626" : "#111827"}
                    style={styles.rowIcon}
                  />
                  <Text
                    style={[
                      styles.rowLabel,
                      row.isLogout && styles.logoutRowLabel,
                    ]}
                    numberOfLines={1}
                  >
                    {row.label}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={row.isLogout ? "#DC2626" : "#9CA3AF"}
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.pinBtn}
            onPress={goManagePin}
            activeOpacity={0.9}
          >
            <Text style={styles.pinBtnText}>Manage PIN</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: (StatusBar.currentHeight || 0) + 4,
  },
  container: { flex: 1, paddingHorizontal: 16, paddingBottom: 16 },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 8,
  },
  closeText: { fontSize: 24, fontWeight: "700" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 24 },

  header: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  avatarWrapper: { marginRight: 16 },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E5F6EA",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: { width: 64, height: 64 },
  avatarInitials: { color: "#118C4F", fontSize: 24, fontWeight: "900" },
  avatarBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  name: { color: "#000000", fontSize: 20, fontWeight: "700", marginBottom: 2 },
  meta: { color: "#6B7280", fontSize: 13 },

  sectionTitle: { color: "#6B7280", fontSize: 13, marginBottom: 8 },
  rowsContainer: { backgroundColor: "#FFFFFF" },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 4,
    justifyContent: "space-between",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  rowIcon: { marginRight: 12 },
  rowLabel: { fontSize: 15, color: "#111827", fontWeight: "500" },

  logoutRow: { marginTop: 12 },
  logoutRowLabel: { color: "#DC2626", fontWeight: "600" },

  pinBtn: {
    marginTop: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#10B981",
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pinBtnText: { color: "#059669", fontWeight: "700", fontSize: 15 },
});
