// tappay/screens/LinkedBanksScreen.js
import React, { useCallback, useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  ScrollView,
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

  const loadBanks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getLinkedBanks(); // must return array
      setBanks(Array.isArray(data) ? data : data?.banks || []);
    } catch (e) {
      console.log("Linked banks error:", e?.message || e);
      Alert.alert("Error", "Unable to load linked banks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBanks();
  }, [loadBanks]);

  const onRemove = (bank) => {
    Alert.alert(
      "Remove bank?",
      `Are you sure you want to remove ${bank.bankName || "this bank"}?`,
      [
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
              Alert.alert("Error", "Could not remove bank.");
            } finally {
              setRemovingId(null);
            }
          },
        },
      ]
    );
  };

  const onSetDefault = async (bank) => {
    try {
      setSettingDefaultId(bank.id);
      const result = await setDefaultBank(bank.id);
      const defaultId = result?.defaultBankId || bank.id;

      setBanks((prev) =>
        prev.map((b) => ({
          ...b,
          isDefault: b.id === defaultId,
        }))
      );
    } catch (e) {
      Alert.alert("Error", "Could not set default bank.");
    } finally {
      setSettingDefaultId(null);
    }
  };

  const onAddBank = () => {
    //   navigation.navigate("AddBank");
  };

  const renderBank = (bank) => {
    // 🔽 FIXES THE `undefined` ISSUE
    const hasName = !!bank.accountName;
    const hasNumber = !!bank.accountNumber || !!bank.accountNumberMasked;

    const numberToShow = bank.accountNumberMasked || bank.accountNumber || "";
    const secondary =
      hasName || hasNumber
        ? `${hasName ? bank.accountName : ""}${
            hasName && hasNumber ? " · " : ""
          }${hasNumber ? numberToShow : ""}`
        : ""; // if nothing → empty string, so we don't render "undefined"

    return (
      <View key={bank.id} style={styles.bankCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bankName}>{bank.bankName || "Bank"}</Text>

          {secondary ? <Text style={styles.bankMeta}>{secondary}</Text> : null}
        </View>

        <View style={styles.bankActions}>
          <TouchableOpacity
            style={[
              styles.chip,
              bank.isDefault && styles.chipActive,
              settingDefaultId === bank.id && { opacity: 0.6 },
            ]}
            onPress={() => onSetDefault(bank)}
            disabled={settingDefaultId === bank.id}
          >
            {settingDefaultId === bank.id ? (
              <ActivityIndicator color="#FFF" size="small" />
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
          >
            {removingId === bank.id ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={styles.removeText}>Remove</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16 }}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>Linked Banks</Text>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate("AddBank")}
          activeOpacity={0.85}
        >
          <Text style={styles.addText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={{ paddingVertical: 20 }}>
          <ActivityIndicator color="#00C853" />
        </View>
      ) : banks.length === 0 ? (
        <View style={{ paddingTop: 40 }}>
          <Text style={styles.emptyTitle}>No banks linked yet</Text>
          <Text style={styles.emptyMeta}>
            Tap “+ Add” to link your first bank account.
          </Text>
        </View>
      ) : (
        banks.map(renderBank)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0B0C",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
  },
  addBtn: {
    backgroundColor: "#00FF7F",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  addText: {
    color: "#000",
    fontWeight: "800",
    fontSize: 14,
  },

  bankCard: {
    backgroundColor: "#121315",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#26282C",
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  bankName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  bankMeta: {
    color: "#9AA0A6",
    fontSize: 12,
  },

  bankActions: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#3A3D42",
    backgroundColor: "#1C1D20",
  },
  chipActive: {
    backgroundColor: "#00FF7F",
    borderColor: "#00FF7F",
  },
  chipText: {
    color: "#E6E6E6",
    fontWeight: "700",
    fontSize: 12,
  },
  chipTextActive: {
    color: "#000",
  },

  removeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#D32F2F",
  },
  removeText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
  },

  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 4,
  },
  emptyMeta: {
    color: "#9AA0A6",
    fontSize: 13,
    textAlign: "center",
  },
});
