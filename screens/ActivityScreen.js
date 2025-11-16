// screens/ActivityScreen.js
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react-native";
import { getHistoryNormalized } from "../services/wallet";

const FILTERS = ["All", "Sent", "Received", "Failed"];

/* ---------- helpers ---------- */
function dayLabel(iso) {
  const d = iso ? new Date(iso) : new Date();
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);

  const isSame = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSame(d, today)) return "TODAY";
  if (isSame(d, yest)) return "YESTERDAY";

  return d
    .toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .toUpperCase();
}

function initials(name = "TX") {
  const s = String(name).trim();
  if (!s) return "TX";
  const parts = s.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Decide the display title/subtitle by raw.type (FUND/WITHDRAW/TRANSFER).
 * Fallback to direction-based labels.
 */
function getDisplayTexts(item) {
  const rawType = String(
    item?.raw?.type || item?.raw?.txnType || item?.raw?.transactionType || ""
  ).toUpperCase();

  const time = new Date(item.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  // FUND
  if (rawType === "FUND") {
    return {
      title: "You added cash",
      subtitle: item.raw?.description || `Added · ${time}`,
    };
  }

  // WITHDRAW
  if (rawType === "WITHDRAW") {
    return {
      title: "You cashed out",
      subtitle: item.raw?.description || `Cash out · ${time}`,
    };
  }

  // TRANSFER or unknown → use direction
  if (item.direction === "sent") {
    return {
      title: "You sent money",
      subtitle: item.raw?.description || `Sent · ${time}`,
    };
  }
  return {
    title: "You received money",
    subtitle: item.raw?.description || `Received · ${time}`,
  };
}

/* ---------- screen ---------- */
export default function ActivityScreen() {
  const [active, setActive] = useState("All");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const load = useCallback(async (pageToLoad = 1, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else {
        setLoading(true);
        setError(false);
      }
      const txs = await getHistoryNormalized(pageToLoad);
      setItems((prev) => (append ? [...prev, ...txs] : txs));
      setHasMore(txs.length === 20); // adjust if your API paginates differently
      setPage(pageToLoad);
    } catch (e) {
      console.log("History error:", e?.message || e);
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    load(1, false);
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load(1, false);
    }, [load])
  );

  const onRefresh = () => {
    setRefreshing(true);
    load(1, false);
  };

  const onEnd = () => {
    if (!loadingMore && hasMore && !loading && !refreshing) {
      load(page + 1, true);
    }
  };

  // filter
  const filtered = useMemo(() => {
    if (active === "All") return items;
    if (active === "Sent") return items.filter((t) => t.direction === "sent");
    if (active === "Received")
      return items.filter((t) => t.direction === "received");
    if (active === "Failed")
      return items.filter((t) => String(t.status).toLowerCase() === "failed");
    return items;
  }, [active, items]);

  // group with headers
  const dataWithHeaders = useMemo(() => {
    const out = [];
    let current = null;
    for (const tx of filtered) {
      const lbl = dayLabel(tx.createdAt);
      if (lbl !== current) {
        out.push({
          __header: true,
          id: `h-${lbl}-${Math.random()}`,
          label: lbl,
        });
        current = lbl;
      }
      out.push(tx);
    }
    return out;
  }, [filtered]);

  const renderItem = ({ item }) => {
    if (item.__header) {
      return (
        <View style={styles.sectionHeaderWrap}>
          <Text style={styles.sectionHeaderText}>{item.label}</Text>
        </View>
      );
    }

    const failed = String(item.status).toLowerCase() === "failed";
    const amountIsPositive = item.amountSigned > 0 && !failed;
    const amountColor = failed
      ? "#E53935"
      : amountIsPositive
      ? "#00FF7F"
      : "#FF4C4C";
    const { title, subtitle } = getDisplayTexts(item);

    return (
      <View style={styles.rowCard}>
        <View style={styles.rowLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(title)}</Text>
          </View>
          <View>
            <Text style={styles.name}>{title}</Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {!failed &&
            (amountIsPositive ? (
              <ArrowDownLeft
                size={18}
                color="#00FF7F"
                style={{ marginRight: 6 }}
              />
            ) : (
              <ArrowUpRight
                size={18}
                color="#FF4C4C"
                style={{ marginRight: 6 }}
              />
            ))}
          <Text style={[styles.amount, { color: amountColor }]}>
            {failed ? "—" : amountIsPositive ? "+" : "−"}₦{" "}
            {Math.abs(item.amountSigned).toLocaleString()}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        {/* Title */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Activity</Text>
        </View>

        {/* Error banner */}
        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>
              Can’t reach server. Pull to refresh.
            </Text>
          </View>
        )}

        {/* Filters */}
        <View style={styles.chips}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setActive(f)}
              style={[styles.chip, active === f && styles.chipActive]}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.chipText, active === f && styles.chipTextActive]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* List */}
        {loading && !refreshing ? (
          <View style={{ padding: 20 }}>
            <ActivityIndicator color="#00C853" />
          </View>
        ) : (
          <FlatList
            data={dataWithHeaders}
            keyExtractor={(item) =>
              item.id || `${item.createdAt}-${item.amount}`
            }
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 24 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#00C853"
              />
            }
            onEndReachedThreshold={0.2}
            onEndReached={onEnd}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>No activity yet</Text>
                <Text style={styles.emptyMeta}>
                  Make a transfer or fund your wallet to see transactions.
                </Text>
              </View>
            }
            ListFooterComponent={
              loadingMore ? (
                <View style={{ paddingVertical: 16 }}>
                  <ActivityIndicator color="#00C853" />
                </View>
              ) : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

/* ---------- styles ---------- */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0B0C" },
  container: { flex: 1, paddingHorizontal: 16 },

  header: { marginTop: 6, marginBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },

  errorBanner: {
    backgroundColor: "#3A1212",
    borderColor: "#5A1C1C",
    borderWidth: 1,
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
  errorText: { color: "#FF6B6B", fontWeight: "700" },

  chips: { flexDirection: "row", gap: 8, marginBottom: 10, flexWrap: "wrap" },
  chip: {
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#1C1C20",
  },
  chipActive: { backgroundColor: "#00C853" },
  chipText: { color: "#B8BFC6", fontSize: 12, fontWeight: "700" },
  chipTextActive: { color: "#0B0B0C" },

  sectionHeaderWrap: { paddingTop: 14, paddingBottom: 6, paddingHorizontal: 4 },
  sectionHeaderText: { color: "#9AA0A6", fontSize: 12, fontWeight: "700" },

  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#121315",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#26282C",
    marginBottom: 10,
    gap: 12,
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12 },

  name: { color: "#FFFFFF", fontSize: 14, fontWeight: "700", maxWidth: 210 },
  subtitle: { color: "#9AA0A6", fontSize: 12, marginTop: 2, maxWidth: 220 },
  amount: { fontSize: 15, fontWeight: "800" },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1A1B1E",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2C2F34",
  },
  avatarText: { color: "#E6E6E6", fontWeight: "800" },

  empty: { alignItems: "center", paddingTop: 40 },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
  },
  emptyMeta: { color: "#9AA0A6", fontSize: 13, textAlign: "center" },
});
