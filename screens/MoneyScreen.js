// screens/MoneyScreen.js
import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { getWalletBalance } from "../services/wallet";
import { meApi } from "../services/auth";
import { api } from "../services/api";

export default function MoneyScreen() {
  const navigation = useNavigation();

  const [balance, setBalance] = useState(0);
  const [greetingName, setGreetingName] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // --- load me (for greeting/avatar) ---
  const loadMe = useCallback(async () => {
    try {
      const me = await meApi();
      const name =
        me?.firstName?.trim() ||
        me?.name?.split(" ")?.[0] ||
        me?.email?.split("@")?.[0] ||
        "there";
      setGreetingName(name);
    } catch {
      // non-blocking
    }
  }, []);

  // --- load balance ---
  const loadBalance = useCallback(async () => {
    try {
      setError("");
      setLoading(true);
      const data = await getWalletBalance(); // { balance }
      setBalance(Number(data?.balance || 0));
    } catch (e) {
      setError("Can’t reach server. Pull to refresh.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // initial load
  useEffect(() => {
    loadMe();
    loadBalance();
  }, [loadMe, loadBalance]);

  // refresh when screen gains focus
  useFocusEffect(
    useCallback(() => {
      loadBalance();
    }, [loadBalance])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadBalance();
  };

  const formattedBalance = `₦${balance.toLocaleString()}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#00C244"
          />
        }
      >
        {/* Top bar */}
        <View style={styles.topbar}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {String(greetingName || "U")
                .slice(0, 2)
                .toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.welcome}>
              Hi, {greetingName} <Text>👋</Text>
            </Text>
            <Text style={styles.welcomeSub}>Welcome back to TapPay</Text>
          </View>

          {/* you removed the TapPay icon; keeping placeholder in case you add it later */}
          {/* <Image source={require("../assets/tappay-icon.png")} style={styles.logo} /> */}
        </View>

        {/* Error banner */}
        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Balance card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Balance</Text>

          {loading ? (
            <ActivityIndicator color="#00C244" style={{ marginVertical: 12 }} />
          ) : (
            <Text style={styles.balanceAmount}>{formattedBalance}</Text>
          )}

          {/* 2×2 BUTTON GRID */}
          <View style={styles.cardButtons}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate("SendMoney")}
            >
              <Text style={styles.primaryBtnText}>Send</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate("RequestMoney")}
            >
              <Text style={styles.secondaryBtnText}>Request</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate("Withdraw")} // ✅ old route name
            >
              <Text style={styles.secondaryBtnText}>Cash Out</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate("AddCash")} // ✅ old route name
            >
              <Text style={styles.secondaryBtnText}>Add Cash</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.tip}>
          Tip: After a transfer or cash out, this tab auto-refreshes when it
          regains focus.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Top bar
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E6F7EE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#C5EED7",
  },
  avatarText: { color: "#00C244", fontWeight: "800" },
  welcome: { color: "#111827", fontSize: 20, fontWeight: "900" },
  welcomeSub: { color: "#6B7280", marginTop: 2, fontSize: 12 },
  logo: { width: 26, height: 26, marginLeft: 10, opacity: 0.95 },

  // Error banner
  errorBanner: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderWidth: 1,
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorText: { color: "#991B1B", fontSize: 13 },

  // Balance card
  balanceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  balanceLabel: {
    color: "#6B7280",
    fontSize: 14,
    marginBottom: 4,
  },
  balanceAmount: {
    color: "#111827",
    fontSize: 40,
    fontWeight: "900",
    marginBottom: 20,
  },

  // Buttons grid
  cardButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  primaryBtn: {
    width: "48%",
    backgroundColor: "#00C244",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },

  secondaryBtn: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 10,
  },
  secondaryBtnText: { color: "#111827", fontSize: 16, fontWeight: "700" },

  tip: {
    color: "#6B7280",
    marginTop: 16,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
});
