// tappay/screens/MoneyScreen.js
// Cash App–style Money screen (clean cards + hide/show balance)
// ✅ Theme-aware (light/dark + accent) via ../theme/themeContext
// ✅ Backend/API logic untouched

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { api } from "../services/api";
import { useTheme } from "../theme/themeContext";

const NGN = "₦";
const MAX_DECIMALS = 0;

function formatNaira(value) {
  const n = Number(value || 0);
  try {
    return (
      NGN +
      n.toLocaleString(undefined, {
        minimumFractionDigits: MAX_DECIMALS,
        maximumFractionDigits: MAX_DECIMALS,
      })
    );
  } catch {
    return NGN + String(Math.round(n));
  }
}

function maskAmount() {
  return `••••`;
}

export default function MoneyScreen({ navigation }) {
  const { colors, mode } = useTheme();
  const c = colors;

  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBalance, setShowBalance] = useState(true);

  const fetchBalance = useCallback(async () => {
    const res = await api.get("/api/wallet/balance");
    const b = res?.data?.balance ?? res?.data ?? 0;
    setBalance(typeof b === "number" ? b : Number(b || 0));
  }, []);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      await fetchBalance();
    } finally {
      setLoading(false);
    }
  }, [fetchBalance]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await fetchBalance();
    } finally {
      setRefreshing(false);
    }
  }, [fetchBalance]);

  const displayBalance = useMemo(() => {
    return showBalance ? formatNaira(balance) : maskAmount();
  }, [showBalance, balance]);

  const go = (routeName) => {
    try {
      navigation.navigate(routeName);
    } catch (e) {
      console.log("Navigation error:", e?.message);
    }
  };

  const topPad = Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0;

  const statusBarStyle = mode === "dark" ? "light-content" : "dark-content";

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: c.background, paddingTop: topPad },
      ]}
    >
      <StatusBar barStyle={statusBarStyle} backgroundColor={c.background} />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header card */}
        <View
          style={[
            styles.headerCard,
            { backgroundColor: c.card, borderColor: c.cardBorder },
          ]}
        >
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => {
                // Optional: tap to open balance details later
                // go("BalanceDetails");
              }}
              style={styles.headerLeft}
              android_ripple={{
                color: mode === "dark" ? "#FFFFFF10" : "#00000010",
                borderless: false,
              }}
            >
              <Text style={[styles.headerLabel, { color: c.text }]}>
                Cash balance
              </Text>
              <Ionicons name="chevron-forward" size={18} color={c.text} />
            </Pressable>

            <Pressable
              onPress={() => setShowBalance((s) => !s)}
              hitSlop={10}
              style={styles.eyeBtn}
            >
              <Ionicons
                name={showBalance ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={c.text}
              />
            </Pressable>
          </View>

          {loading ? (
            <View style={{ paddingVertical: 12 }}>
              <ActivityIndicator color={c.text} />
            </View>
          ) : (
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.55}
              style={[styles.amount, { color: c.text }]}
            >
              {displayBalance}
            </Text>
          )}

          <Text style={[styles.subText, { color: c.mutedText }]}>
            Quick access to send, receive, and manage your wallet.
          </Text>

          {/* Primary pill buttons */}
          <View style={styles.pillRow}>
            <Pressable
              style={({ pressed }) => [
                styles.pill,
                {
                  backgroundColor: c.inputBackground,
                  borderColor: c.cardBorder,
                },
                pressed && styles.pressed,
              ]}
              onPress={() => go("AddCash")}
            >
              <Text style={[styles.pillText, { color: c.text }]}>Add cash</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.pill,
                {
                  backgroundColor: c.inputBackground,
                  borderColor: c.cardBorder,
                },
                pressed && styles.pressed,
              ]}
              onPress={() => go("Withdraw")}
            >
              <Text style={[styles.pillText, { color: c.text }]}>Withdraw</Text>
            </Pressable>
          </View>
        </View>

        {/* Quick actions (Send / Request) */}
        <View style={styles.quickRow}>
          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: c.card, borderColor: c.cardBorder },
              pressed && styles.pressed,
            ]}
            onPress={() => go("SendMoney")}
          >
            <View
              style={[
                styles.quickIconWrap,
                {
                  backgroundColor:
                    mode === "dark" ? c.inputBackground : "#E9FBF2",
                },
              ]}
            >
              <Ionicons name="arrow-up-outline" size={22} color={c.accent} />
            </View>
            <Text style={[styles.quickTitle, { color: c.text }]}>Send</Text>
            <Text style={[styles.quickSub, { color: c.mutedText }]}>
              Wallet or bank
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: c.card, borderColor: c.cardBorder },
              pressed && styles.pressed,
            ]}
            onPress={() => go("RequestMoney")}
          >
            <View
              style={[
                styles.quickIconWrap,
                {
                  backgroundColor:
                    mode === "dark" ? c.inputBackground : "#E9FBF2",
                },
              ]}
            >
              <Ionicons name="arrow-down-outline" size={22} color={c.accent} />
            </View>
            <Text style={[styles.quickTitle, { color: c.text }]}>Request</Text>
            <Text style={[styles.quickSub, { color: c.mutedText }]}>
              Ask for money
            </Text>
          </Pressable>
        </View>

        {/* Feature cards (MVP placeholders) */}
        <View style={styles.sectionTitleRow}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            More for you
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.bigCard,
            { backgroundColor: c.card, borderColor: c.cardBorder },
            pressed && styles.pressed,
          ]}
          onPress={() => go("LinkedBanks")}
        >
          <View style={styles.bigCardRow}>
            <View style={styles.bigCardLeft}>
              <View
                style={[
                  styles.bigIcon,
                  {
                    backgroundColor: c.inputBackground,
                    borderColor: c.cardBorder,
                  },
                ]}
              >
                <Ionicons name="business-outline" size={22} color={c.text} />
              </View>
              <View>
                <Text style={[styles.bigTitle, { color: c.text }]}>
                  Linked banks
                </Text>
                <Text style={[styles.bigSub, { color: c.mutedText }]}>
                  Manage bank connections
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.mutedText} />
          </View>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.bigCard,
            { backgroundColor: c.card, borderColor: c.cardBorder },
            pressed && styles.pressed,
          ]}
          onPress={() => go("Limits")}
        >
          <View style={styles.bigCardRow}>
            <View style={styles.bigCardLeft}>
              <View
                style={[
                  styles.bigIcon,
                  {
                    backgroundColor: c.inputBackground,
                    borderColor: c.cardBorder,
                  },
                ]}
              >
                <Ionicons name="speedometer-outline" size={22} color={c.text} />
              </View>
              <View>
                <Text style={[styles.bigTitle, { color: c.text }]}>Limits</Text>
                <Text style={[styles.bigSub, { color: c.mutedText }]}>
                  Set transfer limits
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.mutedText} />
          </View>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.bigCard,
            { backgroundColor: c.card, borderColor: c.cardBorder },
            pressed && styles.pressed,
          ]}
          onPress={() => go("Notifications")}
        >
          <View style={styles.bigCardRow}>
            <View style={styles.bigCardLeft}>
              <View
                style={[
                  styles.bigIcon,
                  {
                    backgroundColor: c.inputBackground,
                    borderColor: c.cardBorder,
                  },
                ]}
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={c.text}
                />
              </View>
              <View>
                <Text style={[styles.bigTitle, { color: c.text }]}>
                  Notifications
                </Text>
                <Text style={[styles.bigSub, { color: c.mutedText }]}>
                  Alerts & preferences
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.mutedText} />
          </View>
        </Pressable>

        <View style={{ height: 22 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },

  container: {
    padding: 16,
    paddingBottom: 24,
  },

  headerCard: {
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingRight: 6,
  },
  headerLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  eyeBtn: {
    padding: 6,
    borderRadius: 999,
  },

  amount: {
    marginTop: 6,
    fontSize: 44,
    fontWeight: "900",
    letterSpacing: -1,
  },
  subText: {
    marginTop: 8,
    fontSize: 14,
  },

  pillRow: {
    marginTop: 16,
    flexDirection: "row",
    gap: 12,
  },
  pill: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  pillText: {
    fontSize: 16,
    fontWeight: "800",
  },

  quickRow: {
    marginTop: 14,
    flexDirection: "row",
    gap: 12,
  },
  quickCard: {
    flex: 1,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  quickIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  quickTitle: {
    fontSize: 18,
    fontWeight: "900",
  },
  quickSub: {
    marginTop: 2,
    fontSize: 13,
  },

  sectionTitleRow: {
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
  },

  bigCard: {
    borderRadius: 26,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 1,
  },
  bigCardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bigCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 10,
  },
  bigIcon: {
    width: 46,
    height: 46,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  bigTitle: {
    fontSize: 16,
    fontWeight: "900",
  },
  bigSub: {
    marginTop: 2,
    fontSize: 13,
  },

  pressed: {
    opacity: 0.75,
  },
});
