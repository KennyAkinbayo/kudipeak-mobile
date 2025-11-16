import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";

const INITIAL = [
  { id: "n1", text: "Wallet funded ₦5,000", type: "success", read: false },
  { id: "n2", text: "Payment failed", type: "error", read: false },
  {
    id: "n3",
    text: "Transfer received from Tola ₦12,000",
    type: "success",
    read: true,
  },
];

export default function NotificationsScreen() {
  const [items, setItems] = useState(INITIAL);

  const markAllRead = () =>
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  const renderItem = ({ item }) => (
    <View style={[styles.row, item.read ? styles.read : null]}>
      <View
        style={[
          styles.dot,
          { backgroundColor: item.type === "error" ? "#E53935" : "#00C853" },
        ]}
      />
      <Text style={styles.text}>{item.text}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.link}>Mark all read</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
      {items.every((n) => n.read) && (
        <View style={{ alignItems: "center", marginTop: 24 }}>
          <Text style={{ color: "#A0A0A0" }}>You’re all caught up 🎉</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0A0A", padding: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: { color: "#FFFFFF", fontSize: 20, fontWeight: "700" },
  link: { color: "#00C853", fontWeight: "600" },
  row: {
    backgroundColor: "#1C1C1E",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  read: { opacity: 0.6 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  text: { color: "#FFFFFF" },
});
