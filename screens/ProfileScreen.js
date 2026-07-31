// screens/ProfileScreen.js
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { clearToken, meApi } from "../services/auth";
import { uploadProfilePhoto } from "../services/profile";
import { useTheme } from "../theme/themeContext";

export default function ProfileScreen({ navigation }) {
  const { colors } = useTheme();
  const c = colors;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cashTag, setCashTag] = useState("");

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

      // ✅ photo persistence
      setPhotoUrl(me?.photoUrl || null);

      // ✅ cashtag: prefer server value, else fallback to $ + email prefix
      const serverTag =
        me?.cashTag || me?.cashtag || me?.handle || me?.username || "";
      if (serverTag) {
        setCashTag(serverTag.startsWith("$") ? serverTag : `$${serverTag}`);
      } else if (me?.email) {
        const base = me.email.split("@")[0] || "";
        const safe = base.replace(/[^a-zA-Z0-9_]/g, "");
        setCashTag(safe ? `$${safe}` : "");
      } else {
        setCashTag("");
      }
    } catch (e) {
      console.log("Failed to load profile:", e?.message ?? e);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadMe(); // ✅ refresh profile every time screen becomes active
    }, []),
  );

  const initials = useMemo(() => {
    const base = name || email || "U";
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
      "Are you sure you want to log out of KudiPeak on this device?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log out", style: "destructive", onPress: actuallyLogout },
      ],
    );
  };

  // ✅ X behavior: close if possible, otherwise fallback to Money tab
  const closeScreen = () => {
    if (navigation.canGoBack?.() && navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    const parent = navigation.getParent?.();
    if (parent) parent.navigate("Money");
  };

  const handleRowPress = (key) => {
    switch (key) {
      case "personal":
        navigation.navigate("ProfileDetails");
        return;
      case "verification":
        navigation.navigate("Verification");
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
      case "documents":
        navigation.navigate("Documents");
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
    { key: "verification", label: "Identity Verification", icon: "shield-outline"},
    { key: "banks", label: "Linked Banks", icon: "business-outline" },
    { key: "limits", label: "Limits", icon: "scale-outline" },
    { key: "security", label: "Security", icon: "shield-checkmark-outline" },
    {
      key: "notifications",
      label: "Notifications",
      icon: "notifications-outline",
    },
    { key: "appearance", label: "Appearance", icon: "color-palette-outline" },
    { key: "help", label: "Help & Support", icon: "help-circle-outline" },

    // ✅ Documents row icon fixed + key matches switch
    { key: "documents", label: "Documents", icon: "document-text-outline" },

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
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (result.canceled) return;

      const uri = result.assets?.[0]?.uri;
      if (!uri) return;

      setUploading(true);
      const res = await uploadProfilePhoto(uri);
      if (res?.photoUrl) setPhotoUrl(res.photoUrl);
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || "Upload failed.";
      Alert.alert("Error", msg);
    } finally {
      setUploading(false);
    }
  };

  const danger = c.danger;
  const text = c.text;
  const muted = c.mutedText;

  return (
    <View style={[styles.safeArea, { backgroundColor: c.background }]}>
      {/* Helps status bar look right on dark mode too */}
      <StatusBar
        barStyle={c.mode === "dark" ? "light-content" : "dark-content"}
      />

      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={closeScreen}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.closeText, { color: text }]}>✕</Text>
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
              <View
                style={[
                  styles.avatarCircle,
                  { backgroundColor: c.card, borderColor: c.cardBorder },
                ]}
              >
                {photoUrl ? (
                  <Image
                    source={{ uri: photoUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Text style={[styles.avatarInitials, { color: c.accent }]}>
                    {initials}
                  </Text>
                )}
              </View>

              <View
                style={[
                  styles.avatarBadge,
                  { backgroundColor: c.background, borderColor: c.cardBorder },
                ]}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color={text} />
                ) : (
                  <Ionicons name="camera-outline" size={16} color={text} />
                )}
              </View>
            </TouchableOpacity>

            <View style={{ flexShrink: 1 }}>
              <Text style={[styles.name, { color: text }]}>{name}</Text>

              {(!!email || !!cashTag) && (
                <View
                  style={[
                    styles.identityCard,
                    { backgroundColor: c.card, borderColor: c.cardBorder },
                  ]}
                >
                  {!!email && (
                    <Text style={[styles.identityText, { color: text }]}>
                      {email}
                    </Text>
                  )}
                  {!!cashTag && (
                    <Text style={[styles.cashTagText, { color: text }]}>
                      {cashTag}
                    </Text>
                  )}
                </View>
              )}

              {!!phone && (
                <Text style={[styles.meta, { color: muted }]}>{phone}</Text>
              )}
            </View>
          </View>

          <View
            style={[styles.sectionDivider, { backgroundColor: c.cardBorder }]}
          />

          <Text style={[styles.sectionTitle, { color: text }]}>
            Account &amp; settings
          </Text>

          <View style={styles.rowsContainer}>
            {rows.map((row) => {
              const isLogout = !!row.isLogout;
              const iconColor = isLogout ? danger : text;
              const chevronColor = isLogout ? danger : muted;
              const labelColor = isLogout ? danger : text;

              return (
                <TouchableOpacity
                  key={row.key}
                  style={styles.row}
                  activeOpacity={0.85}
                  onPress={() => handleRowPress(row.key)}
                >
                  <View style={styles.rowLeft}>
                    <Ionicons
                      name={row.icon}
                      size={20}
                      color={iconColor}
                      style={styles.rowIcon}
                    />
                    <Text
                      style={[styles.rowLabel, { color: labelColor }]}
                      numberOfLines={1}
                    >
                      {row.label}
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={chevronColor}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.pinBtn,
              { borderColor: c.accent, backgroundColor: "transparent" },
            ]}
            onPress={goManagePin}
            activeOpacity={0.9}
          >
            <Text style={[styles.pinBtnText, { color: c.accent }]}>
              Manage PIN
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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

  header: { flexDirection: "row", alignItems: "center", marginBottom: 16 },

  avatarWrapper: { marginRight: 16 },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
  },
  avatarImage: { width: 64, height: 64 },
  avatarInitials: { fontSize: 24, fontWeight: "900" },

  avatarBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    elevation: 3,
  },

  name: { fontSize: 25, fontWeight: "700", marginBottom: 8 },
  meta: { fontSize: 13 },

  identityCard: {
    alignSelf: "flex-start",
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  identityText: { fontSize: 12, fontWeight: "600" },
  cashTagText: { fontSize: 12, fontWeight: "800", marginTop: 2 },

  sectionDivider: {
    height: 1,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 25,
    fontWeight: "700",
    marginBottom: 8,
  },

  rowsContainer: {},
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 4,
    justifyContent: "space-between",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  rowIcon: { marginRight: 12 },
  rowLabel: { fontSize: 15, fontWeight: "500" },

  pinBtn: {
    marginTop: 24,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pinBtnText: { fontWeight: "800", fontSize: 15 },
});
