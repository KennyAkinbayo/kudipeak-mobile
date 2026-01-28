// screens/DocumentsScreen.js
import { Ionicons } from "@expo/vector-icons";
import {
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function DocumentsScreen({ navigation }) {
  const Row = ({ icon, title, onPress }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.rowLeft}>
        <Ionicons name={icon} size={20} color="#111827" />
        <Text style={styles.rowTitle}>{title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#111827" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.safeTop} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Documents</Text>
        <View style={{ width: 42 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.h1}>Category</Text>

        <View style={styles.list}>
          <Row
            icon="document-text-outline"
            title="Account statements"
            onPress={() => navigation.navigate("AccountStatements")}
          />
          <Row
            icon="wallet-outline"
            title="Savings"
            onPress={() =>
              navigation.navigate("DocPlaceholder", { title: "Savings" })
            }
          />
          <Row
            icon="stats-chart-outline"
            title="Stocks"
            onPress={() =>
              navigation.navigate("DocPlaceholder", { title: "Stocks" })
            }
          />
          <Row
            icon="logo-bitcoin"
            title="Bitcoin"
            onPress={() =>
              navigation.navigate("DocPlaceholder", { title: "Bitcoin" })
            }
          />
          <Row
            icon="receipt-outline"
            title="Tax returns"
            onPress={() =>
              navigation.navigate("DocPlaceholder", { title: "Tax returns" })
            }
          />
          <Row
            icon="card-outline"
            title="Card and ATM fees"
            onPress={() =>
              navigation.navigate("DocPlaceholder", {
                title: "Card and ATM fees",
              })
            }
          />
        </View>

        <Text style={styles.note}>
          KudiPeak will add more document types as features roll out.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  safeTop: {
    height: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
    backgroundColor: "#FFFFFF",
  },

  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },

  content: { paddingHorizontal: 16, paddingTop: 14 },
  h1: { fontSize: 34, fontWeight: "900", color: "#111827", marginBottom: 12 },

  list: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  row: {
    paddingVertical: 18,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  rowTitle: { fontSize: 18, fontWeight: "700", color: "#111827" },

  note: { marginTop: 14, fontSize: 12.5, color: "#6B7280" },
});
