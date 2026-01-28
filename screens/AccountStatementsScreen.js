import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Sample PDFs (stable public links)
const SAMPLE_PDFS = [
  "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  "https://www.africau.edu/images/default/sample.pdf",
];

export default function AccountStatementsScreen({ navigation }) {
  const year = new Date().getFullYear();

  const months = useMemo(
    () => [
      "December",
      "November",
      "October",
      "September",
      "August",
      "July",
      "June",
      "May",
      "April",
      "March",
      "February",
      "January",
    ],
    [],
  );

  const openMonth = (monthName, index) => {
    const pdfUrl = SAMPLE_PDFS[index % SAMPLE_PDFS.length];

    navigation.navigate("StatementViewer", {
      title: `${monthName} ${year}`,
      pdfUrl,
    });
  };

  const Row = ({ title, onPress }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
      <Text style={styles.rowTitle}>{title}</Text>
      <Ionicons name="chevron-forward" size={20} color="#111827" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      {/* Android status bar spacing */}
      {Platform.OS === "android" && (
        <View style={{ height: StatusBar.currentHeight || 0 }} />
      )}

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Account statements</Text>

        <View style={{ width: 42 }} />
      </View>

      {/* Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.year}>{year}</Text>

        <View style={styles.list}>
          {months.map((m, idx) => (
            <Row key={m} title={m} onPress={() => openMonth(m, idx)} />
          ))}
        </View>

        <Text style={styles.note}>
          Sample statements for development. Replace with your real statement
          URLs later from the backend.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },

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

  content: {
    padding: 16,

    // ✅ THIS is the key line that fixes your red circle issue
    paddingBottom: Platform.OS === "android" ? 96 : 48,
  },

  year: {
    fontSize: 36,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 10,
  },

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
  rowTitle: { fontSize: 18, fontWeight: "700", color: "#111827" },

  note: { marginTop: 14, fontSize: 12.5, color: "#6B7280" },
});
