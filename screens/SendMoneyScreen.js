import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  DeviceEventEmitter,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import { getPinStatus, verifyPin } from "../services/security";
import { sendMoney } from "../services/transfers";
import { getWalletBalance } from "../services/wallet";

import { meApi } from "../services/auth";
import { getRecentRecipients, searchRecipients } from "../services/user";

export default function SendMoneyScreen({ navigation }) {
  // =========================
  // Form State
  // =========================
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [showPinPad, setShowPinPad] = useState(false);
  const [note, setNote] = useState("");

  // =========================
  // search recipients, results area
  // =========================
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // =========================
  // Get email
  // =========================

  const [myEmail, setMyEmail] = useState("");
  const [recentRecipients, setRecentRecipients] = useState([]);
  // =========================
  // Wallet Balance
  // =========================
  const [balance, setBalance] = useState(0);
  const [balLoading, setBalLoading] = useState(false);

  // =========================
  // UI State
  // =========================
  const [err, setErr] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // =========================
  // Success Modal
  // =========================
  const [showSuccess, setShowSuccess] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState({
    recipient: "",
    amount: 0,
  });

  // =========================
  // Derived Values
  // =========================
  const pinValid = /^\d{4}$/.test(pin);
  const amountNumber = Number(amount);

  const exceedsBalance =
    !Number.isNaN(amountNumber) && amountNumber > 0 && amountNumber > balance;

  const formValid =
    !!to && !Number.isNaN(amountNumber) && amountNumber > 0 && !exceedsBalance;
  useEffect(() => {
    const q = to.trim();

    console.log("Searching for:", q);

    if (q.length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearching(true);

        const results = await searchRecipients(q);

        console.log("Results:", results);

        setSearchResults(results);
      } catch (e) {
        console.log("Search error:", e);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [to]);
  // ==================================================
  // 🔒 SCREEN-LEVEL PIN ENFORCEMENT (AUTO REDIRECT)
  // ==================================================
  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      (async () => {
        try {
          const hasPin = await getPinStatus();
          if (!mounted) return;

          if (!hasPin) {
            navigation.navigate("PinManagement", {
              mode: "setup",
              next: "SendMoney",
            });
          }
        } catch {
          navigation.navigate("PinManagement", {
            mode: "setup",
            next: "SendMoney",
          });
        }
      })();

      return () => {
        mounted = false;
      };
    }, [navigation]),
  );

  // ==================================================
  // Load Wallet Balance On Focus
  // ==================================================
  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      (async () => {
        try {
          setBalLoading(true);
          const res = await getWalletBalance();
          const [walletRes, me, recent] = await Promise.all([
            getWalletBalance(),
            meApi(),
            getRecentRecipients(),
          ]);

          if (mounted) {
            setBalance(Number(walletRes?.balance || 0));
            setMyEmail((me?.email || "").trim().toLowerCase());
            setRecentRecipients(recent || []);
          }
        } catch {
          // silent
        } finally {
          if (mounted) setBalLoading(false);
        }
      })();

      return () => {
        mounted = false;
      };
    }, []),
  );
  // during sending Money, you cannot go back until the request is completed!
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (verifying || confirming) return true;
        return false;
      };

      const sub = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );

      return () => sub.remove();
    }, [verifying, confirming]),
  );

  // ==================================================
  // Open Confirm Modal
  // ==================================================

  const openConfirm = async (enteredPin) => {
    setErr("");

    const finalPin = enteredPin || pin; // 👈 ADD HERE

    if (!to || Number.isNaN(amountNumber) || amountNumber <= 0) {
      setErr("Enter a valid recipient and an amount greater than 0.");
      return;
    }

    if (exceedsBalance) {
      setErr(
        `Insufficient balance. Available: ₦${balance.toLocaleString("en-NG")}`,
      );
      return;
    }

    if (finalPin.length !== 4) {
      setErr("Enter your 4-digit PIN.");
      return;
    }

    try {
      setVerifying(true);
      const ok = await verifyPin(finalPin);

      if (!ok) {
        setErr("Incorrect PIN. Please try again.");
        return;
      }

      setShowConfirm(true);
    } catch (e) {
      const raw = e?.message || e?.error || e?.msg || e;
      setErr(String(raw || "Unable to verify PIN."));
    } finally {
      setVerifying(false);
    }
  };

  // ==================================================
  // Confirm Send
  // ==================================================
  const confirmSend = async () => {
    setErr("");

    try {
      setConfirming(true);

      await sendMoney({
        to,
        amount: amountNumber,
        note,
        pin,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      setSuccessReceipt({
        recipient: to?.trim() || "",
        amount: amountNumber || 0,
      });

      setShowConfirm(false);
      setShowSuccess(true);
      setTimeout(() => {
        DeviceEventEmitter.emit("tx:updated");
      }, 300);

      setTo("");
      setAmount("");
      setPin("");
      setNote("");

      navigation.getParent()?.navigate("Money", { refresh: Date.now() });
      navigation.getParent()?.navigate("Activity", { refresh: Date.now() });

      setTimeout(() => {
        navigation.getParent()?.navigate("Money");
      }, 50);
    } catch (e) {
      const raw =
        e?.message || e?.error || e?.msg || (typeof e === "string" ? e : "");

      const text = /insufficient/i.test(raw)
        ? "Insufficient balance."
        : /recipient.*not.*found|user.*not.*found|not\s*found/i.test(raw)
  ? "Recipient not found."
          : /pin/i.test(raw) && /required/i.test(raw)
            ? pin
              ? "Incorrect PIN. Please try again."
              : "PIN is required."
            : raw || "Transfer failed. Please try again.";

      setErr(text);

      if (
        /pin/i.test(text) ||
        /recipient/i.test(text) ||
        /yourself/i.test(text)
      ) {
        setShowConfirm(false);
      }
    } finally {
      setConfirming(false);
    }
  };

  const sendDisabled = verifying || confirming || !formValid;

  // ==================================================
  // UI
  // ==================================================
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
  style={styles.container}
  contentContainerStyle={styles.scrollContent}
  keyboardShouldPersistTaps="handled"
  showsVerticalScrollIndicator={false}
>
        <Text style={styles.title}>Send Money</Text>

        <Text style={styles.label}>Recipient</Text>
        <TextInput
          placeholder="Email / Phone / $cashtag"
          placeholderTextColor="#8B939E"
          style={styles.input}
          value={to}
          onChangeText={setTo}
          autoCapitalize="none"
        />
        {searchResults.length > 0 && (
          <View style={{ marginTop: 12, marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: "#111827",
                marginBottom: 10,
              }}
            >
              Search Results
            </Text>

            {searchResults.map((r) => {
              const displayName = r.name || r.handle || r.email;

              const subtitle = r.handle ? `@${r.handle}` : r.email;

              const initials = displayName
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <TouchableOpacity
                  key={r.id}
                  onPress={() => {
                    setTo(r.handle ? `@${r.handle}` : r.email);

                    setSearchResults([]);
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 10,
                  }}
                >
                  {r.photoUrl ? (
                    <Image
                      source={{ uri: r.photoUrl }}
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        marginRight: 12,
                      }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        backgroundColor: "#00C853",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 12,
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontWeight: "700",
                        }}
                      >
                        {initials}
                      </Text>
                    </View>
                  )}

                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "600",
                      }}
                    >
                      {displayName}
                    </Text>

                    <Text
                      style={{
                        fontSize: 13,
                        color: "#6B7280",
                      }}
                    >
                      {subtitle}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {recentRecipients.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: "#111827",
                marginBottom: 10,
              }}
            >
              Recent Recipients
            </Text>

            {recentRecipients.slice(0, 5).map((r) => {
              const displayName = r.name || r.handle || r.email || "Unknown";

              const subtitle = r.handle ? `@${r.handle}` : r.email;

              const initials = displayName
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <TouchableOpacity
                  key={r.email}
                  onPress={() => setTo(r.handle ? `@${r.handle}` : r.email)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 10,
                  }}
                >
                  {/* Avatar */}
                  {r.photoUrl ? (
                    <Image
                      source={{ uri: r.photoUrl }}
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        marginRight: 12,
                      }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        backgroundColor: "#00C853",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 12,
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontWeight: "700",
                        }}
                      >
                        {initials}
                      </Text>
                    </View>
                  )}

                  {/* Name + Handle */}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "600",
                        color: "#111827",
                      }}
                    >
                      {displayName}
                    </Text>

                    <Text
                      style={{
                        fontSize: 13,
                        color: "#6B7280",
                        marginTop: 2,
                      }}
                    >
                      {subtitle}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <Text style={styles.label}>Amount (₦)</Text>
        <TextInput
          placeholder="0.00"
          placeholderTextColor="#8B939E"
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
        />

        {exceedsBalance && (
          <Text style={styles.error}>
            Insufficient balance. Available: ₦{balance.toLocaleString("en-NG")}
          </Text>
        )}
        {/*
        <Text style={styles.label}>PIN</Text>
        <TextInput
          placeholder="Enter 4–6 digit PIN"
          placeholderTextColor="#8B939E"
          style={styles.input}
          value={pin}
          onChangeText={setPin}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
        />
        */}

        <Text style={styles.label}>Note (optional)</Text>
        <TextInput
          placeholder="Add a note"
          placeholderTextColor="#8B939E"
          style={[styles.input, { height: 90, textAlignVertical: "top" }]}
          value={note}
          onChangeText={setNote}
          multiline
        />

        {!!err && <Text style={styles.error}>{err}</Text>}

        <TouchableOpacity
          style={[styles.btn, sendDisabled && { opacity: 0.6 }]}
          //onPress={openConfirm}
          onPress={() => {
            setErr("");

            const recipient = to.trim().toLowerCase();

            if (myEmail && recipient === myEmail) {
              setErr("You cannot send money to yourself.");
              return;
            }

            setPin("");
            setShowPinPad(true);
          }}
          disabled={sendDisabled}
        >
          {verifying || confirming ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.btnText}>Send</Text>
          )}
        </TouchableOpacity>

        {/* ================= CONFIRM MODAL ================= */}
        <Modal
          visible={showConfirm}
          transparent
          animationType="fade"
          onRequestClose={() => setShowConfirm(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Confirm Transfer</Text>

              <View style={styles.row}>
                <Text style={styles.rowLabel}>Recipient</Text>
                <Text style={styles.rowValue}>{to}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.rowLabel}>Amount</Text>
                <Text style={styles.rowValue}>
                  ₦ {amountNumber.toLocaleString()}
                </Text>
              </View>

              {note ? (
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>Note</Text>
                  <Text style={styles.rowValue}>{note}</Text>
                </View>
              ) : null}

              <View style={styles.row}>
                <Text style={styles.rowLabel}>PIN</Text>
                <Text style={styles.rowValue}>
                  {"•".repeat(pin.length || 4)}
                </Text>
              </View>

              {!!err && (
                <Text style={[styles.error, { marginTop: 8 }]}>{err}</Text>
              )}

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalCancel]}
                  onPress={() => setShowConfirm(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalBtn,
                    styles.modalConfirm,
                    (confirming || !!err) && { opacity: 0.4 },
                  ]}
                  onPress={confirmSend}
                  disabled={confirming || !!err}
                >
                  {confirming ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <Text style={styles.modalConfirmText}>Confirm</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ================= SUCCESS MODAL ================= */}
        <Modal
          visible={showSuccess}
          transparent
          animationType="fade"
          onRequestClose={() => setShowSuccess(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Transfer Submitted</Text>

              <Text style={{ color: "#B8BFC6", marginBottom: 12 }}>
                Your transfer has been successfully submitted.
              </Text>

              <View style={styles.row}>
                <Text style={styles.rowLabel}>Recipient</Text>
                <Text style={styles.rowValue}>
                  {successReceipt.recipient || "-"}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.rowLabel}>Amount</Text>
                <Text style={styles.rowValue}>
                  ₦ {Number(successReceipt.amount || 0).toLocaleString()}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  styles.modalConfirm,
                  { marginTop: 16, alignSelf: "flex-end" },
                ]}
                onPress={() => setShowSuccess(false)}
              >
                <Text style={styles.modalConfirmText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        {/* ================= PIN MODAL ===================== */}

        <Modal visible={showPinPad} animationType="slide">
          <View style={{ flex: 1, backgroundColor: "#fff" }}>
            {/* HEADER */}

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                padding: 16,
              }}
            >
              {/* X button */}
              <TouchableOpacity
                onPress={() => {
                  setShowPinPad(false);
                  setPin("");
                }}
              >
                <Text style={{ fontSize: 20 }}>✕</Text>
              </TouchableOpacity>

              {/* Title */}
              <Text style={{ fontSize: 16, fontWeight: "600" }}>
                Confirm your Cash PIN
              </Text>

              {/* Spacer */}
              <View style={{ width: 24 }} />
            </View>

            {/* PIN DOTS */}
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <View style={{ flexDirection: "row" }}>
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      marginHorizontal: 6,
                      backgroundColor: i < pin.length ? "#00C853" : "#ccc",
                    }}
                  />
                ))}
              </View>
            </View>

            {/* KEYPAD */}
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {[
                ["1", "2", "3"],
                ["4", "5", "6"],
                ["7", "8", "9"],
                ["", "0", "⌫"],
              ].map((row, i) => (
                <View
                  key={i}
                  style={{ flexDirection: "row", marginVertical: 10 }}
                >
                  {row.map((key) => (
                    <TouchableOpacity
                      key={key}
                      style={{ width: 80, alignItems: "center" }}
                      onPress={() => {
                        if (key === "⌫") {
                          setPin(pin.slice(0, -1));
                        } else if (key && pin.length < 4) {
                          setPin((prev) => {
                            const newPin = prev + key;

                            if (newPin.length === 4) {
                              setTimeout(() => {
                                openConfirm(newPin);
                                setShowPinPad(false);
                              }, 150);
                            }

                            return newPin;
                          });
                        }
                      }}
                    >
                      <Text style={{ fontSize: 24 }}>{key}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </View>

            {/* CONTINUE BUTTON */}
            <View style={{ padding: 20 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: "#00C853",
                  padding: 15,
                  borderRadius: 30,
                  alignItems: "center",
                  opacity: pin.length === 4 ? 1 : 0.5,
                }}
                disabled={pin.length !== 4}
                onPress={() => {
                  setShowPinPad(false);
                  openConfirm();
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>
                  Continue
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ==================================================
// Styles
// ==================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF", padding: 20 },
  scrollContent: {
  paddingBottom: 40,
},
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 16,
  },
  label: { color: "#6B7280", fontSize: 12, marginBottom: 6 },
  input: {
    backgroundColor: "#FFFFFF",
    color: "#11827",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  btn: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 6,
  },
  btnText: { color: "#000", fontWeight: "800", fontSize: 16 },
  error: {
    color: "#FF4C4C",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  modalTitle: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#26282C",
  },
  rowLabel: { color: "#9AA0A6", fontSize: 13 },
  rowValue: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "700",
    maxWidth: "65%",
    textAlign: "right",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 14,
    gap: 10,
  },
  modalBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  modalCancel: { backgroundColor: "#F3F4F6" },
  modalConfirm: { backgroundColor: "#00FF7F" },
  modalCancelText: { color: "#E6E6E6", fontWeight: "700" },
  modalConfirmText: { color: "#000", fontWeight: "800" },
});
