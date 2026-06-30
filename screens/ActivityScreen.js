import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  acceptRequest,
  cancelRequest,
  getRequests,
  rejectRequest,
} from "../services/requests";
import { getHistoryNormalized } from "../services/wallet";

const FILTERS = ["All", "Sent", "Received", "Failed", "Requests"];

// ---- helpers ----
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

function fullNameFromUser(u) {
  if (!u) return "Unknown user";
  if (u.firstName || u.lastName) {
    return (
      `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
      u.email ||
      u.handle ||
      "Unknown user"
    );
  }
  if (u.name) return u.name;
  if (u.email) return u.email;
  if (u.handle) return `@${u.handle}`;
  return "Unknown user";
}

function formatNaira(n) {
  const value = Number(n || 0);
  return `₦${value.toLocaleString("en-NG")}`;
}

// ---- screen ----
export default function ActivityScreen() {
  const navigation = useNavigation();

  const [active, setActive] = useState("All");

  // for filtering the activies in the activity screen
  const [search, setSearch] = useState("");

  // transactions
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // requests
  const [incomingReq, setIncomingReq] = useState([]);
  const [outgoingReq, setOutgoingReq] = useState([]);
  const [reqError, setReqError] = useState(false);
  const [reqLoading, setReqLoading] = useState(false);
  const [reqActionId, setReqActionId] = useState(null);

  // =========================
  // PIN
  // =========================
  const [pinVisible, setPinVisible] = useState(false);
  const [pinValue, setPinValue] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinSubmitting, setPinSubmitting] = useState(false);
  const [acceptingReqId, setAcceptingReqId] = useState(null);

  // =========================
  // PIN
  // =========================
  const activeRef = useRef(active);
  const pollInFlightRef = useRef(false);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const openPinModal = (reqId) => {
    setAcceptingReqId(reqId);
    setPinValue("");
    setPinError("");
    setPinVisible(true);
  };

  const closePinModal = () => {
    if (pinSubmitting) return;
    setPinVisible(false);
    setPinValue("");
    setPinError("");
    setAcceptingReqId(null);
  };

  const confirmAcceptWithPin = async () => {
    if (!acceptingReqId) return;

    const pin = String(pinValue || "").trim();
    if (!pin) {
      setPinError("Enter your PIN to accept.");
      return;
    }

    try {
      setPinSubmitting(true);
      setReqActionId(acceptingReqId);

      await acceptRequest(acceptingReqId, pin);

      closePinModal();
      await Promise.all([loadRequests(), loadTx(1, false)]);
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Wrong PIN or failed to accept request.";
      setPinError(msg);
    } finally {
      setPinSubmitting(false);
      setReqActionId(null);
    }
  };

  // badge counts ONLY incoming pending
  const pendingRequestsCount = useMemo(() => {
    const incCount = (incomingReq || []).filter(
      (r) => String(r.status).toUpperCase() === "PENDING",
    ).length;
    return incCount;
  }, [incomingReq]);

  // -------- LOAD TRANSACTIONS ----------
  const loadTx = useCallback(async (pageToLoad = 1, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else {
        setLoading(true);
        setError(false);
      }

      const txs = await getHistoryNormalized(pageToLoad);
      setItems((prev) => {
        if (!append) return txs;

        const merged = [...prev, ...txs];

        const unique = merged.filter(
          (item, index, self) =>
            index === self.findIndex((t) => t.id === item.id),
        );

        return unique;
      });
      setHasMore(txs.length >= 20);
      setPage(pageToLoad);
    } catch (e) {
      // console.log("History error:", e?.message || e);
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  // -------- LOAD REQUESTS ----------
  const loadRequests = useCallback(async () => {
    try {
      setReqError(false);
      setReqLoading(true);
      const res = await getRequests();
      const incoming = Array.isArray(res?.incoming) ? res.incoming : [];
      const outgoing = Array.isArray(res?.outgoing) ? res.outgoing : [];
      setIncomingReq(incoming);
      setOutgoingReq(outgoing);
    } catch (e) {
      // console.log("Requests load error:", e?.message || e);
      setReqError(true);
      setIncomingReq([]);
      setOutgoingReq([]);
    } finally {
      setReqLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTx(1, false);
    loadRequests();
  }, [loadTx, loadRequests]);

  useFocusEffect(
    useCallback(() => {
      // initial fetch on focus
      loadTx(1, false);
      loadRequests();

      // poll while focused (updates other phone without pull-to-refresh)
      const intervalId = setInterval(async () => {
        if (pollInFlightRef.current) return;
        pollInFlightRef.current = true;

        try {
          // Always refresh requests so badge stays fresh
          await loadRequests();

          // Only refresh transactions when user is NOT in Requests tab
          // (keeps it lighter + avoids jumping while viewing requests)
          if (activeRef.current !== "Requests") {
            await loadTx(1, false);
          }
        } catch (e) {
          // keep silent; your existing error UI already handles failures
        } finally {
          pollInFlightRef.current = false;
        }
      }, 60000); // every 60 seconds

      return () => clearInterval(intervalId);
    }, [loadTx, loadRequests]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadTx(1, false);
    loadRequests();
  };

  const onEndReached = () => {
    if (
      !loadingMore &&
      hasMore &&
      !loading &&
      !refreshing &&
      active !== "Requests" &&
      items.length > 0
    ) {
      loadTx(page + 1, true);
    }
  };

  // ====== TRANSACTIONS VIEW ======
  const filtered = useMemo(() => {
    let results = items;

    if (active === "Sent") {
      results = results.filter((t) => t.direction === "sent");
    } else if (active === "Received") {
      results = results.filter((t) => t.direction === "received");
    } else if (active === "Failed") {
      results = results.filter(
        (t) => String(t.status).toLowerCase() === "failed",
      );
    }

    if (search.trim()) {
      const q = search.toLowerCase();

      results = results.filter((t) => {
        const name = String(t.name || "").toLowerCase();
        const subtitle = String(t.subtitle || "").toLowerCase();

        const senderHandle = String(t.raw?.sender?.handle || "").toLowerCase();

        const receiverHandle = String(
          t.raw?.receiver?.handle || "",
        ).toLowerCase();

        const senderEmail = String(t.raw?.sender?.email || "").toLowerCase();

        const receiverEmail = String(
          t.raw?.receiver?.email || "",
        ).toLowerCase();

        const amount = String(Math.abs(t.amountSigned || 0));

        const type = String(t.raw?.type || t.type || "").toLowerCase();

        return (
          name.includes(q) ||
          subtitle.includes(q) ||
          senderHandle.includes(q) ||
          receiverHandle.includes(q) ||
          senderEmail.includes(q) ||
          receiverEmail.includes(q) ||
          amount.includes(q) ||
          type.includes(q)
        );
      });
    }

    return results;
  }, [active, items, search]);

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

  // ====== REQUESTS VIEW ======
  // FIX: incoming shows PENDING only
  // FIX: outgoing shows PENDING + REJECTED + ACCEPTED (so sender sees declined/accepted)
  // CANCELLED stays hidden (disappears from both)
  const requestsList = useMemo(() => {
    const arr = [];

    const statusUp = (r) => String(r.status || "").toUpperCase();

    (incomingReq || []).forEach((r) => {
      const s = statusUp(r);
      if (s === "PENDING") arr.push({ ...r, __dir: "incoming" });
    });

    (outgoingReq || []).forEach((r) => {
      const s = statusUp(r);
      if (s === "PENDING" || s === "REJECTED" || s === "ACCEPTED") {
        arr.push({ ...r, __dir: "outgoing" });
      }
    });

    arr.sort((a, b) => {
      const da = new Date(a.createdAt || a.created_at || 0).getTime();
      const db = new Date(b.createdAt || b.created_at || 0).getTime();
      return db - da;
    });

    return arr;
  }, [incomingReq, outgoingReq]);

  // -------- RENDER TX ROW ----------
  const renderTxItem = ({ item }) => {
    console.log("TRANSFER USER:", JSON.stringify(item.raw?.receiver, null, 2));
    if (item.__header) {
      return (
        <View style={styles.sectionHeaderWrap}>
          <Text style={styles.sectionHeaderText}>{item.label}</Text>
        </View>
      );
    }

    const failed = String(item.status).toLowerCase() === "failed";
    const positive = item.amountSigned > 0 && !failed;
    const amountColor = failed ? "#B91C1C" : positive ? "#00C244" : "#EF4444";

    const time = new Date(item.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    //const rawType = String(item.raw?.type || "").toUpperCase();

    const rawType = String(item.raw?.type ?? item.type ?? "").toUpperCase();
    let title = item.name;
    let subtitle = item.subtitle;

    if (rawType === "FUND") {
      title = "Add money";
      subtitle = item.raw?.description || `Cash added · ${time}`;
    } else if (rawType === "WITHDRAW") {
      title = "Withdrawal";
      subtitle = item.raw?.description || `Cash out · ${time}`;
    } else if (rawType === "TRANSFER") {
      const senderName = [
        item.raw?.sender?.firstName,
        item.raw?.sender?.lastName,
      ]
        .filter(Boolean)
        .join(" ")
        .trim();

      const senderLabel =
        senderName ||
        item.raw?.sender?.handle ||
        item.raw?.sender?.email ||
        "Unknown sender";

      const receiverName = [
        item.raw?.receiver?.firstName,
        item.raw?.receiver?.lastName,
      ]
        .filter(Boolean)
        .join(" ")
        .trim();

      const receiverLabel =
        receiverName ||
        item.raw?.receiver?.handle ||
        item.raw?.receiver?.email ||
        "Unknown Recepient";

      if (item.direction === "sent") {
        title = "Payment sent";
        subtitle = `To ${receiverLabel}`;
      } else {
        title = "Payment received";
        subtitle = `From ${senderLabel}`;
      }
    } else {
      title =
        item.name ||
        (item.direction === "sent" ? "Payment sent" : "Payment received");
      subtitle =
        item.subtitle ||
        `${item.direction === "sent" ? "Sent" : "Received"} · ${time}`;
    }

    let avatarBg = "#E5E7EB";
    let avatarColor = "#111827";
    let avatarText = initials(title);

    let avatarUrl = null;

    if (rawType === "FUND" || rawType === "WITHDRAW") {
      avatarBg = "#00C244";
      avatarColor = "#FFFFFF";
      avatarText = "₦";
    } else if (rawType === "TRANSFER") {
      const senderLabel =
        item.raw?.sender?.handle || item.raw?.sender?.email || "";
      const receiverName = [
        item.raw?.receiver?.firstName,
        item.raw?.receiver?.lastName,
      ]
        .filter(Boolean)
        .join(" ")
        .trim();

      const receiverLabel =
        receiverName ||
        item.raw?.receiver?.handle ||
        item.raw?.receiver?.email ||
        "";
      const isSent = item.direction === "sent";
      avatarUrl = isSent
        ? item.raw?.receiver?.photoUrl
        : item.raw?.sender?.photoUrl;
      const otherLabel = isSent ? receiverLabel : senderLabel;

      const firstChar = String(otherLabel || "")
        .trim()
        .charAt(0)
        .toUpperCase();

      avatarText = firstChar || initials(title);
    }

    const handlePress = () => {
      (navigation.getParent() ?? navigation).navigate("TransactionDetail", {
        tx: item,
      });
    };

    return (
      <TouchableOpacity onPress={handlePress} activeOpacity={0.85}>
        <View style={styles.rowCard}>
          <View style={styles.rowLeft}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
                <Text style={[styles.avatarText, { color: avatarColor }]}>
                  {avatarText}
                </Text>
              </View>
            )}
            <View>
              <Text style={styles.name}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
          </View>

          <View style={styles.rowRight}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {!failed &&
                (positive ? (
                  <ArrowDownLeft
                    size={18}
                    color="#00C244"
                    style={{ marginRight: 6 }}
                  />
                ) : (
                  <ArrowUpRight
                    size={18}
                    color="#EF4444"
                    style={{ marginRight: 6 }}
                  />
                ))}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={[styles.amount, { color: amountColor }]}
              >
                {failed ? "—" : positive ? "+" : "−"}₦
                {Math.abs(item.amountSigned).toLocaleString()}
              </Text>
            </View>
            <Text style={styles.time}>{time}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // -------- REQUEST ACTION HANDLERS --------
  const refreshAllAfterAction = async () => {
    await Promise.all([loadRequests(), loadTx(1, false)]);
  };

  const handleAccept = (reqId) => {
    openPinModal(reqId);
  };

  const handleDecline = async (reqId) => {
    try {
      setReqActionId(reqId);
      await rejectRequest(reqId);
      await refreshAllAfterAction();
    } catch (e) {
      const msg =
        e?.response?.data?.error || e?.message || "Failed to decline request.";
      Alert.alert("Error", msg);
    } finally {
      setReqActionId(null);
    }
  };

  const handleCancel = async (reqId) => {
    try {
      setReqActionId(reqId);
      await cancelRequest(reqId);
      await refreshAllAfterAction();
    } catch (e) {
      const msg =
        e?.response?.data?.error || e?.message || "Failed to cancel request.";
      Alert.alert("Error", msg);
    } finally {
      setReqActionId(null);
    }
  };

  // -------- RENDER REQUEST ROW ----------
  const renderRequestItem = ({ item }) => {
    console.log("REQUEST ITEM:", JSON.stringify(item, null, 2));
    const dir = item.__dir;
    const status = String(item.status || "").toUpperCase();
    const isPending = status === "PENDING";
    const isIncoming = dir === "incoming";

    const counterparty = isIncoming ? item.fromUser : item.toUser;
    const counterpartyName = fullNameFromUser(counterparty);
    const firstChar = counterpartyName.trim().charAt(0).toUpperCase() || "T";
    const requestAvatarUrl = counterparty?.photoUrl || null;

    const amountText = formatNaira(item.amount);
    const when = new Date(item.createdAt || item.created_at).toLocaleString(
      undefined,
      {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      },
    );

    let title;
    let subtitle;

    if (isIncoming) {
      title = counterpartyName;
      subtitle = `requested ${amountText}`;
    } else {
      title = `Fund request`;
      subtitle = `From ${counterpartyName}`;
    }

    const actionLoading = reqActionId === item.id;

    // Status pill for sender (outgoing) when REJECTED/ACCEPTED
    let statusLabel = "";
    let statusColor = "#9CA3AF";
    if (!isPending) {
      if (status === "ACCEPTED") {
        statusLabel = "Accepted";
        statusColor = "#16A34A";
      } else if (status === "REJECTED") {
        statusLabel = "Declined";
        statusColor = "#B91C1C";
      } else {
        statusLabel = status;
        statusColor = "#6B7280";
      }
    }

    return (
      <View style={styles.rowCard}>
        <View style={styles.rowLeft}>
          {requestAvatarUrl ? (
            <Image source={{ uri: requestAvatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: "#E5E7EB" }]}>
              <Text style={[styles.avatarText, { color: "#111827" }]}>
                {firstChar}
              </Text>
            </View>
          )}
          <View>
            <Text style={styles.name}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <Text style={[styles.time, { marginTop: 2 }]}>{when}</Text>
          </View>
        </View>

        <View style={styles.requestRight}>
          <Text style={[styles.amount, { color: "#111827" }]}>
            {amountText}
          </Text>

          {isPending ? (
            isIncoming ? (
              <View style={styles.reqButtonsRow}>
                <TouchableOpacity
                  style={[
                    styles.reqPrimaryBtn,
                    actionLoading && { opacity: 0.6 },
                  ]}
                  onPress={() => handleAccept(item.id)}
                  disabled={actionLoading}
                  activeOpacity={0.85}
                >
                  <Text style={styles.reqPrimaryText}>Accept</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.reqSecondaryBtn,
                    actionLoading && { opacity: 0.6 },
                  ]}
                  onPress={() => handleDecline(item.id)}
                  disabled={actionLoading}
                  activeOpacity={0.85}
                >
                  <Text style={styles.reqSecondaryText}>Decline</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.reqButtonsRow}>
                <TouchableOpacity
                  style={[
                    styles.reqSecondaryBtn,
                    actionLoading && { opacity: 0.6 },
                  ]}
                  onPress={() => handleCancel(item.id)}
                  disabled={actionLoading}
                  activeOpacity={0.85}
                >
                  <Text style={styles.reqSecondaryText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )
          ) : (
            // show status pill for outgoing accepted/declined
            <View style={styles.reqStatusPill}>
              <Text style={[styles.reqStatusText, { color: statusColor }]}>
                {statusLabel}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const showingRequests = active === "Requests";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Activity</Text>
          <Text style={styles.headerSub}>
            {showingRequests
              ? "See who is requesting money from you and what you requested."
              : "Your recent sends, cash-ins and cash-outs."}
          </Text>
        </View>

        {error && !showingRequests && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>
              Can&apos;t reach server. Pull to refresh.
            </Text>
          </View>
        )}

        {reqError && showingRequests && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>
              Can&apos;t load requests. Pull to refresh.
            </Text>
          </View>
        )}
        <TextInput
          placeholder="Search activity..."
          value={search}
          onChangeText={setSearch}
          style={{
            borderWidth: 1,
            borderColor: "#E5E7EB",
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginBottom: 12,
            backgroundColor: "#FFFFFF",
          }}
        />
        <View style={styles.chipsRow}>
          {FILTERS.map((f) => {
            const isReqChip = f === "Requests";
            const activeChip = active === f;
            const showBadge = isReqChip && pendingRequestsCount > 0;

            return (
              <TouchableOpacity
                key={f}
                onPress={() => setActive(f)}
                style={[styles.chip, activeChip && styles.chipActive]}
                activeOpacity={0.8}
              >
                <View style={styles.chipInnerRow}>
                  <Text
                    style={[
                      styles.chipText,
                      activeChip && styles.chipTextActive,
                    ]}
                  >
                    {f}
                  </Text>
                  {showBadge && (
                    <View
                      style={[styles.badge, activeChip && styles.badgeActive]}
                    >
                      <Text style={styles.badgeText}>
                        {pendingRequestsCount}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {showingRequests ? (
          reqLoading && !refreshing ? (
            <View style={{ padding: 20 }}>
              <ActivityIndicator size="large" color="#00C244" />
            </View>
          ) : (
            <FlatList
              data={requestsList}
              keyExtractor={(item) => `req-${item.id}`}
              renderItem={renderRequestItem}
              contentContainerStyle={{ paddingBottom: 24 }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor="#16A34A"
                />
              }
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyTitle}>No requests</Text>
                  <Text style={styles.emptyMeta}>
                    When someone requests money from you, it will show up here.
                  </Text>
                </View>
              }
            />
          )
        ) : loading && !refreshing ? (
          <View style={{ padding: 20 }}>
            <ActivityIndicator size="large" color="#00C244" />
          </View>
        ) : (
          <FlatList
            data={dataWithHeaders}
            keyExtractor={(item) =>
              item.__header ? item.id : item.id?.toString()
            }
            renderItem={renderTxItem}
            contentContainerStyle={{ paddingBottom: 24 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#16A34A"
              />
            }
            onEndReachedThreshold={0.2}
            onEndReached={onEndReached}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>No transactions yet</Text>
                <Text style={styles.emptyMeta}>
                  Add cash or send money to see your activity.
                </Text>
              </View>
            }
            ListFooterComponent={
              loadingMore ? (
                <View style={{ paddingVertical: 10 }}>
                  <ActivityIndicator size="large" color="#00C244" />
                </View>
              ) : null
            }
          />
        )}

        {/* PIN Modal */}
        <Modal
          visible={pinVisible}
          transparent
          animationType="fade"
          onRequestClose={closePinModal}
        >
          <View style={styles.pinOverlay}>
            <View style={styles.pinCard}>
              <Text style={styles.pinTitle}>Enter PIN</Text>
              <Text style={styles.pinSub}>
                Enter your transfer PIN to accept this request.
              </Text>

              <TextInput
                value={pinValue}
                onChangeText={(t) => {
                  setPinValue(t);
                  if (pinError) setPinError("");
                }}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                style={styles.pinInput}
              />

              {!!pinError && <Text style={styles.pinError}>{pinError}</Text>}

              <View style={styles.pinBtnRow}>
                <TouchableOpacity
                  style={styles.pinCancelBtn}
                  onPress={closePinModal}
                  disabled={pinSubmitting}
                  activeOpacity={0.85}
                >
                  <Text style={styles.pinCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.pinConfirmBtn}
                  onPress={confirmAcceptWithPin}
                  disabled={pinSubmitting}
                  activeOpacity={0.85}
                >
                  {pinSubmitting ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.pinConfirmText}>Confirm</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  container: { flex: 1, backgroundColor: "#FFFFFF", padding: 16 },

  header: { marginBottom: 6 },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#111827" },
  headerSub: { color: "#6B7280", fontSize: 12, marginTop: 4 },

  errorBanner: {
    backgroundColor: "#FEE2E2",
    borderColor: "#FCA5A5",
    borderWidth: 1,
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
  errorText: { color: "#B91C1C", fontWeight: "700", fontSize: 12 },

  chipsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    marginBottom: 12,
    flexWrap: "nowrap",
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#00C244", borderColor: "#00C244" },
  chipInnerRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  chipText: { color: "#6B7280", fontSize: 12, fontWeight: "700" },
  chipTextActive: { color: "#FFFFFF" },

  badge: {
    minWidth: 18,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeActive: { backgroundColor: "#FFFFFF" },
  badgeText: { fontSize: 10, fontWeight: "800", color: "#111827" },

  sectionHeaderWrap: { paddingTop: 14, paddingBottom: 6, paddingHorizontal: 4 },
  sectionHeaderText: { color: "#9CA3AF", fontSize: 12, fontWeight: "700" },

  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 14,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },

  name: { color: "#111827", fontSize: 15, fontWeight: "700" },
  subtitle: { color: "#6B7280", fontSize: 12, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: "800" },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  avatarText: { fontWeight: "800" },

  rowRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 4,
    minWidth: 120,
  },
  time: { fontSize: 11, color: "#9CA3AF" },

  requestRight: { alignItems: "flex-end", justifyContent: "center", gap: 6 },
  reqButtonsRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  reqPrimaryBtn: {
    backgroundColor: "#00C244",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  reqPrimaryText: { color: "#000000", fontSize: 11, fontWeight: "800" },
  reqSecondaryBtn: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  reqSecondaryText: { color: "#111827", fontSize: 11, fontWeight: "700" },

  // status pill (added back, minimal)
  reqStatusPill: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
  },
  reqStatusText: { fontSize: 11, fontWeight: "700" },

  empty: { alignItems: "center", paddingTop: 40 },
  emptyTitle: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
  },
  emptyMeta: { color: "#6B7280", fontSize: 13 },

  // PIN modal styles
  pinOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  pinCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
  },
  pinTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  pinSub: { fontSize: 12, color: "#6B7280", marginBottom: 12 },
  pinInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    textAlign: "center",
    letterSpacing: 6,
    marginBottom: 8,
  },
  pinError: { color: "#B91C1C", fontSize: 12, marginBottom: 8 },
  pinBtnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 6,
  },
  pinCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  pinCancelText: { color: "#111827", fontSize: 13, fontWeight: "700" },
  pinConfirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#00C244",
  },
  pinConfirmText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
});
