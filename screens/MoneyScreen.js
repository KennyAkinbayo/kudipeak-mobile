// screens/MoneyScreen.js
import React, { useCallback, useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Platform,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getWalletBalance } from "../services/wallet";
import { meApi } from "../services/auth";

export default function MoneyScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [greetingName, setGreetingName] = useState("Kehinde");
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // --- fetch profile (for greeting) ---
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

  // --- fetch balance ---
  const loadBalance = useCallback(async () => {
    try {
      setError("");
      const data = await getWalletBalance(); // expects { balance: number }
      setBalance(Number(data?.balance || 0));
    } catch (e) {
      setError("Can’t reach server. Pull to refresh.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // first mount
  useEffect(() => {
    loadMe();
    loadBalance();
  }, [loadMe, loadBalance]);

  // refresh balance whenever this tab regains focus
  useFocusEffect(
    useCallback(() => {
      loadBalance();
    }, [loadBalance])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadBalance();
  };

  const goSend = () => navigation.navigate("SendMoney");
  const goWithdraw = () => navigation.navigate("Withdraw");
  const goAddCash = () => navigation.navigate("AddCash"); // placeholder

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B0B0C" }}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={[styles.container]}
        contentContainerStyle={{
          paddingTop: Math.max(insets.top - 8, 8), // keep clear of status icons
          paddingHorizontal: 16,
          paddingBottom: 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#00C853"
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
            <Text style={styles.welcome} numberOfLines={1}>
              Hi, {greetingName} <Text>👋</Text>
            </Text>
            <Text style={styles.welcomeSub}>Welcome back</Text>
          </View>

          <Image
            source={require("../assets/logo/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Error banner */}
        {!!error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Balance Card */}
        <View style={styles.card}>
          {/* decorative corner */}
          <View style={styles.cardDeco} />

          <Text style={styles.cardLabel}>Available Balance</Text>

          {loading ? (
            <View style={{ paddingVertical: 18 }}>
              <ActivityIndicator color="#00C853" />
            </View>
          ) : (
            <Text style={styles.amount}>
              ₦ {Number(balance).toLocaleString()}
            </Text>
          )}

          <View style={styles.cardButtons}>
            <TouchableOpacity style={styles.primaryBtn} onPress={goSend}>
              <Text style={styles.primaryBtnText}>Send</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.neutralBtn} onPress={goWithdraw}>
              <Text style={styles.neutralBtnText}>Cash Out</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.ghostBtn, styles.ghostBtnDisabled]}
              onPress={goAddCash}
              activeOpacity={0.9}
            >
              <Text style={styles.ghostBtnText}>Add Cash</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tip */}
        <Text style={styles.tip}>
          Tip: After a transfer or cash out, this tab auto-refreshes when it
          regains focus.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Top bar
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1C1D20",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#2A2D31",
  },
  avatarText: { color: "#E6E6E6", fontWeight: "800" },
  welcome: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  welcomeSub: { color: "#9AA0A6", marginTop: 2, fontSize: 12 },
  logo: { width: 26, height: 26, marginLeft: 10, opacity: 0.95 },

  // Error banner
  errorBanner: {
    backgroundColor: "#3A1212",
    borderColor: "#5A1C1C",
    borderWidth: 1,
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
  errorText: { color: "#FF6B6B", fontWeight: "700" },

  // Balance card
  card: {
    backgroundColor: "#15231C",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#1E2B25",
    marginBottom: 14,
    overflow: "hidden",
    ...Platform.select({
      android: { elevation: 2 },
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 8 },
      },
    }),
  },
  cardDeco: {
    position: "absolute",
    right: -40,
    top: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(0,255,127,0.08)",
  },
  cardLabel: { color: "#B8C2BA", fontSize: 13, marginBottom: 6 },
  amount: {
    color: "#FFFFFF",
    fontSize: 42,
    fontWeight: "900",
    letterSpacing: 0.5,
    marginBottom: 14,
  },

  cardButtons: { flexDirection: "row", gap: 10 },

  primaryBtn: {
    flex: 1,
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryBtnText: { color: "#000", fontWeight: "900", fontSize: 16 },

  neutralBtn: {
    flex: 1,
    backgroundColor: "#232427",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2E3237",
  },
  neutralBtnText: { color: "#EDEFF1", fontWeight: "800", fontSize: 16 },

  ghostBtn: {
    flex: 1,
    backgroundColor: "#1A1B1E",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2E3237",
  },
  ghostBtnDisabled: {
    opacity: 0.7,
  },
  ghostBtnText: { color: "#C9CDD2", fontWeight: "800", fontSize: 16 },

  // Tip
  tip: {
    color: "#8E949C",
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
  },
});
