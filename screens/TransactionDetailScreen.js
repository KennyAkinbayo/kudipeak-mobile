// screens/TransactionDetailScreen.js
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import { X as XIcon } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getMeUser } from "../services/user"; // { email, handle, firstName, middleName, lastName, ... }

function buildUserLabel(userObj) {
  if (!userObj) return "Unknown";
  const first = userObj.firstName?.trim();
  const last = userObj.lastName?.trim();
  if (first || last) {
    return [first, last].filter(Boolean).join(" ");
  }
  if (userObj.handle) return userObj.handle;
  if (userObj.email) return userObj.email;
  return "Unknown";
}

export default function TransactionDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const tx = route.params?.tx;

  const [me, setMe] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const u = await getMeUser();
        setMe(u);
      } catch (e) {
        console.log("getMeUser error", e?.message || e);
      }
    })();
  }, []);

  const myFullName = useMemo(() => {
    if (!me) return "You";
    const first = me.firstName?.trim();
    const last = me.lastName?.trim();
    if (first || last) {
      return [first, last].filter(Boolean).join(" ");
    }
    if (me.handle) return me.handle;
    if (me.email) return me.email;
    return "You";
  }, [me]);

  if (!tx) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.errorText}>No transaction data.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const reference = tx.id || tx.raw?.id;
  const copyRef = async () => {
    await Clipboard.setStringAsync(String(reference));
  };

  const failed = String(tx.status).toLowerCase() === "failed";
  const positive = tx.amountSigned > 0 && !failed;
  const rawType = String(tx.raw?.type || "").toUpperCase();

  // Date + time like: "Sep 9 at 10:39 AM"
  const d = new Date(tx.createdAt);
  const dateLabel = d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  const timeLabel = d.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  const dateTimeDisplay = `${dateLabel} at ${timeLabel}`;

  // Title similar to Activity
  let title = tx.name;
  if (rawType === "FUND") title = "Wallet funded";
  else if (rawType === "WITHDRAW") title = "Withdrawal";
  else if (rawType === "TRANSFER") {
    title = tx.direction === "sent" ? "You sent money" : "You received money";
  }

  // Amount label
  const amountPrefix = failed ? "" : positive ? "+" : "−";
  const amountDisplay = `${amountPrefix}₦${Math.abs(
    tx.amountSigned,
  ).toLocaleString()}`;

  // Sender / receiver display labels (from tx.raw)
  const senderUser = tx.raw?.sender;
  const receiverUser = tx.raw?.receiver;

  const senderLabel = buildUserLabel(senderUser);
  const receiverLabel = buildUserLabel(receiverUser);

  // Avatar (green ₦ or initial)
  let avatarText = "₦";
  if (rawType === "TRANSFER") {
    const isSent = tx.direction === "sent";
    const other = isSent ? receiverLabel : senderLabel;
    avatarText =
      String(other || "₦")
        .trim()
        .charAt(0)
        .toUpperCase() || "₦";
  }

  // ---- STATUS + "Payment between" text ----
  const statusLabel = failed ? "Failed" : "Complete";

  let statusDetail = "";
  let paymentToName = "";
  let paymentFromName = "";

  if (rawType === "TRANSFER") {
    if (tx.direction === "received") {
      // ✅ You received money
      paymentToName = myFullName;
      paymentFromName = senderLabel;
    } else {
      // ✅ You sent money
      paymentToName = receiverLabel;
      paymentFromName = myFullName;
    }

    // Your requested wording:
    // "Payment between
    //  To: { ... }
    //  From: { ... }"
    statusDetail = `Payment between\nTo: ${paymentToName}\nFrom: ${paymentFromName}`;
  } else {
    // Other types keep old style
    statusDetail =
      tx.raw?.description ||
      (failed
        ? "This transaction did not complete."
        : "Funds were processed successfully.");
  }

  // ---- "Transferred from" / "Transferred to" rows (same behavior as before for all types) ----
  let transferredFrom = "";
  let transferredTo = "";

  if (rawType === "TRANSFER") {
    if (tx.direction === "sent") {
      // You sent: from KudiPeak Wallet, to other person
      transferredFrom = "KudiPeak Wallet";
      transferredTo = receiverLabel;
    } else {
      // You received: from other person, to KudiPeak Wallet
      transferredFrom = senderLabel;
      transferredTo = "KudiPeak Wallet";
    }
  } else if (rawType === "FUND") {
    transferredFrom = "Bank account";
    transferredTo = "KudiPeak Wallet";
  } else if (rawType === "WITHDRAW") {
    transferredFrom = "KudiPeak wallet";
    transferredTo = "Bank account";
  } else {
    transferredFrom = "KudiPeak Wallet";
    transferredTo = "KudiPeak Wallet";
  }

  const close = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        {/* Top close button */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={close} hitSlop={10}>
            <XIcon size={24} color="#000" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          {/* Header: avatar, title, date, amount */}
          <View style={styles.header}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{avatarText}</Text>
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subTitle}>{dateTimeDisplay}</Text>

            <Text
              style={[
                styles.amount,
                failed
                  ? { color: "#E53935" }
                  : positive
                    ? { color: "#00C853" }
                    : { color: "#000" },
              ]}
            >
              {amountDisplay}
            </Text>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Transaction details section */}
          <Text style={styles.sectionTitle}>Transaction details</Text>

          {/* Status + Payment between */}
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>{failed ? "!" : "✓"}</Text>
            <View style={styles.detailTextWrap}>
              <Text
                style={[
                  styles.detailLabel,
                  failed ? styles.statusFailed : styles.statusSuccess,
                ]}
              >
                {statusLabel}
              </Text>
              <Text style={styles.detailSub}>{statusDetail}</Text>
            </View>
          </View>

          {/* Transferred from */}
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>₦</Text>
            <View style={styles.detailTextWrap}>
              <Text style={styles.detailLabel}>Transferred from</Text>
              <Text style={styles.detailSub}>{transferredFrom}</Text>
            </View>
          </View>

          {/* Transferred to */}
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>⇢</Text>
            <View style={styles.detailTextWrap}>
              <Text style={styles.detailLabel}>Transferred to</Text>
              <Text style={styles.detailSub}>{transferredTo}</Text>
            </View>
          </View>

          {/* Reference */}
          {tx.id && (
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>#</Text>
              <View style={styles.detailTextWrap}>
                <View style={styles.row}>
                  <Text style={styles.label}>Reference</Text>

                  <TouchableOpacity onPress={copyRef}>
                    <Text style={{ color: "#00C244", fontWeight: "600" }}>
                      {reference}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* What you can do */}
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>What you can do</Text>

          <TouchableOpacity
            style={styles.actionRow}
            activeOpacity={0.8}
            onPress={() => {}}
          >
            <Text style={styles.actionText}>Contact Support</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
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
    paddingHorizontal: 16,
  },
  topBar: {
    paddingTop: 8,
    paddingBottom: 4,
    alignItems: "flex-start",
  },

  header: {
    alignItems: "flex-start",
    marginTop: 8,
    marginBottom: 24,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#00C853",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000000",
  },
  subTitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#555",
  },
  amount: {
    marginTop: 24,
    fontSize: 32,
    fontWeight: "800",
  },

  divider: {
    height: 1,
    backgroundColor: "#E0E0E0",
    marginVertical: 24,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginBottom: 16,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  detailIcon: {
    width: 24,
    fontSize: 18,
    color: "#000",
    marginRight: 12,
    marginTop: 2,
  },
  detailTextWrap: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  detailSub: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },

  actionRow: {
    paddingVertical: 12,
  },
  actionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },

  errorText: {
    marginTop: 40,
    textAlign: "center",
    color: "#000",
  },
  statusSuccess: {
    color: "#00C244",
    fontWeight: "600",
  },

  statusFailed: {
    color: "#E5484D",
    fontWeight: "600",
  },
});
