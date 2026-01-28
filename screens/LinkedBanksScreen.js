// tappay/screens/LinkedBanksScreen.js
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  getLinkedBanks,
  removeLinkedBank,
  setDefaultBank,
} from "../services/banks";

export default function LinkedBanksScreen() {
  const navigation = useNavigation();
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [settingDefaultId, setSettingDefaultId] = useState(null);

  const goAddBank = useCallback(() => {
    navigation.navigate("AddBank");
  }, [navigation]);

  // ✅ Put "+ Add" in the NAV HEADER so it never disappears
  /*
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={goAddBank}
          activeOpacity={0.85}
          style={styles.headerAddBtn}
        >
          <Text style={styles.headerAddText}>+ Add</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, goAddBank]); */

  const loadBanks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getLinkedBanks();
      // Support both: array response OR {banks:[...]} response
      const list = Array.isArray(data) ? data : data?.banks;
      setBanks(Array.isArray(list) ? list : []);
    } catch (e) {
      const status = e?.response?.status;

      // Treat "no banks" as empty state (no alert)
      if (status === 404 || status === 204) {
        setBanks([]);
      } else {
        console.log(
          "Linked banks error:",
          e?.response?.data || e?.message || e,
        );
        Alert.alert("Error", "Unable to load linked banks.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBanks();
    }, [loadBanks]),
  );

  const onRemove = (bank) => {
    Alert.alert("Remove bank", `Remove ${bank?.bankName || "this bank"}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            setRemovingId(bank.id);
            await removeLinkedBank(bank.id);
            setBanks((prev) => prev.filter((b) => b.id !== bank.id));
          } catch (e) {
            console.log(
              "Remove bank error:",
              e?.response?.data || e?.message || e,
            );
            Alert.alert("Error", "Could not remove bank.");
          } finally {
            setRemovingId(null);
          }
        },
      },
    ]);
  };

  const onSetDefault = async (bank) => {
    try {
      setSettingDefaultId(bank.id);

      // If backend route exists, this persists
      await setDefaultBank(bank.id);

      // Always reflect in UI
      setBanks((prev) =>
        prev.map((b) => ({
          ...b,
          isDefault: b.id === bank.id,
        })),
      );
    } catch (e) {
      const status = e?.response?.status;

      // If default endpoint isn't implemented yet, still set locally
      if (status === 404) {
        setBanks((prev) =>
          prev.map((b) => ({
            ...b,
            isDefault: b.id === bank.id,
          })),
        );
        Alert.alert(
          "Default bank",
          "Default bank is not yet enabled on the server. I set it locally for now.",
        );
      } else {
        console.log("Set default error:", e?.response?.data || e?.message || e);
        Alert.alert("Error", "Could not set default bank.");
      }
    } finally {
      setSettingDefaultId(null);
    }
  };

  const renderBank = (bank) => {
    const name = bank?.bankName || "Bank";
    const acctLast4 = bank?.accountLast4 || bank?.last4 || "";
    const acctMasked = acctLast4 ? `****${acctLast4}` : "";
    const acctName = bank?.accountName || "";
    const code = bank?.bankCode ? `(${bank.bankCode})` : "";

    const parts = [];
    if (acctName) parts.push(acctName);
    if (acctMasked) parts.push(acctMasked);
    const secondary = parts.join(" · ");

    return (
      <View key={bank.id} style={styles.bankCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bankName}>
            {name} {code}
          </Text>

          {!!secondary && <Text style={styles.bankMeta}>{secondary}</Text>}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[
                styles.chip,
                bank.isDefault && styles.chipActive,
                settingDefaultId === bank.id && { opacity: 0.6 },
              ]}
              onPress={() => onSetDefault(bank)}
              disabled={settingDefaultId === bank.id}
              activeOpacity={0.85}
            >
              {settingDefaultId === bank.id ? (
                <ActivityIndicator
                  color={bank.isDefault ? "#FFFFFF" : "#111827"}
                  size="small"
                />
              ) : (
                <Text
                  style={[
                    styles.chipText,
                    bank.isDefault && styles.chipTextActive,
                  ]}
                >
                  {bank.isDefault ? "Default" : "Set Default"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.removeBtn,
                removingId === bank.id && { opacity: 0.6 },
              ]}
              onPress={() => onRemove(bank)}
              disabled={removingId === bank.id}
              activeOpacity={0.85}
            >
              {removingId === bank.id ? (
                <ActivityIndicator color="#B91C1C" size="small" />
              ) : (
                <Text style={styles.removeText}>Remove</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.hint}>Loading banks…</Text>
        </View>
      ) : banks.length ? (
        <>
          {banks.map(renderBank)}

          {/* ✅ Always allow adding another bank (even when list exists) */}
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={goAddBank}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Add another bank</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No banks linked yet</Text>
          <Text style={styles.hint}>
            Add a bank to cash out from your KudiPeak wallet.
          </Text>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={goAddBank}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Add a bank</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 16, paddingBottom: 24 },

  // ✅ Header button (navigation headerRight)
  headerAddBtn: {
    backgroundColor: "#16A34A",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 12,
  },
  headerAddText: { color: "#FFFFFF", fontWeight: "900" },

  bankCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  bankName: { color: "#111827", fontSize: 15, fontWeight: "900" },
  bankMeta: { color: "#6B7280", marginTop: 6, fontSize: 13 },

  actionsRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },

  chip: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginRight: 10,
  },
  chipActive: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  chipText: { color: "#111827", fontWeight: "900", fontSize: 12 },
  chipTextActive: { color: "#FFFFFF" },

  removeBtn: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  removeText: { color: "#B91C1C", fontWeight: "900", fontSize: 12 },

  center: {
    marginTop: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: "#111827",
    fontWeight: "900",
    fontSize: 16,
    marginBottom: 6,
  },
  hint: { color: "#6B7280", marginTop: 10, fontSize: 13, textAlign: "center" },

  primaryBtn: {
    backgroundColor: "#16A34A",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginTop: 16,
    alignSelf: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontWeight: "900" },
});
