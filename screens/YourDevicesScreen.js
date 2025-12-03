// tappay/screens/YourDevicesScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";

const MOCK_DEVICES = [
  {
    id: "current",
    name: "This device",
    type: "Android phone",
    location: "Lagos, Nigeria",
    lastActive: "Just now",
    current: true,
  },
  {
    id: "web-1",
    name: "Chrome on Windows",
    type: "Web browser",
    location: "Riverside, USA",
    lastActive: "2 days ago",
    current: false,
  },
  {
    id: "ios-1",
    name: "iPhone 13",
    type: "iOS app",
    location: "Lagos, Nigeria",
    lastActive: "1 week ago",
    current: false,
  },
];

export default function YourDevicesScreen() {
  const handleRemove = (device) => {
    if (device.current) {
      Alert.alert(
        "Cannot remove this device",
        "You are currently using this device."
      );
      return;
    }

    Alert.alert("Remove device", `Sign out ${device.name}? (UI only for now)`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          // Later: call backend to revoke session
          // For now just show a confirmation
          Alert.alert("Removed", `${device.name} has been signed out.`);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Devices</Text>
      <Text style={styles.subtitle}>
        These are the devices that have accessed your TapPay account.
      </Text>

      <ScrollView
        style={{ marginTop: 12 }}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {MOCK_DEVICES.map((d) => (
          <View key={d.id} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.deviceName}>
                {d.name} {d.current ? "· Current" : ""}
              </Text>
              <Text style={styles.meta}>
                {d.type} · {d.location}
              </Text>
              <Text style={styles.meta}>Last active: {d.lastActive}</Text>
            </View>

            {!d.current && (
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => handleRemove(d)}
                activeOpacity={0.85}
              >
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0C", padding: 16 },
  title: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  subtitle: {
    color: "#9AA0A6",
    fontSize: 12,
    marginTop: 4,
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#121315",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#26282C",
    padding: 14,
    marginBottom: 10,
    alignItems: "center",
    gap: 10,
  },
  deviceName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 3,
  },
  meta: {
    color: "#9AA0A6",
    fontSize: 12,
  },

  removeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FF4C4C",
  },
  removeText: {
    color: "#FF4C4C",
    fontSize: 12,
    fontWeight: "700",
  },
});
