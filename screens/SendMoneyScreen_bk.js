import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getPinStatus, verifyPin } from "../services/security";
import { sendMoney } from "../services/transfers";
import { getWalletBalance } from "../services/wallet";

export default function SendMoneyScreen({ navigation }) {
  // Form state
  const [to, setTo] = useState(""); // email / phone / $cashtag
  const [amount, setAmount] = useState(""); // string input
  const [pin, setPin] = useState(""); // 4–6 digits
  const [note, setNote] = useState("");
  // Wallet Balance
  const [balance, setBalance] = useState(0);
  const [balLoading, setBalLoading] = useState(false);

  // succes state from Modal
  const [showSuccess, setShowSuccess] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState({
    recipient: "",
    amount: 0,
  });
  //

  // UI state
  const [err, setErr] = useState("");
  const [verifying, setVerifying] = useState(false); // while verifying PIN before modal
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirming, setConfirming] = useState(false); // while sending after confirm

  // Local validators
  const pinValid = /^\d{4,6}$/.test(pin);
  const amountNumber = Number(amount);
  const exceedsBalance =
    !Number.isNaN(amountNumber) && amountNumber > 0 && amountNumber > balance;
  const formValid =
    !!to &&
    !Number.isNaN(amountNumber) &&
    amountNumber > 0 &&
    pinValid &&
    !exceedsBalance;

  /**
   * STEP 1: Pre-verify the PIN with backend BEFORE opening the modal.
   * If incorrect → show error and DO NOT open modal.
   */
  const openConfirm = async () => {
    setErr("");

    try {
      // 🔒 STEP 0: Ensure user has created a PIN
      const hasPin = await getPinStatus();
      if (!hasPin) {
        navigation.navigate("PinManagement", {
          redirectTo: "SendMoney",
        });
        return;
      }

      // Basic client validation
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

      if (!pinValid) {
        setErr("PIN must be 4–6 digits.");
        return;
      }

      // 🔐 Verify PIN before opening modal
      setVerifying(true);
      const ok = await verifyPin(pin);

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

  /**
   * STEP 2: After confirm, actually perform the transfer.
   * On success → clear fields and navigate to Money tab (auto-refresh balance there).
   */
  const confirmSend = async () => {
    setErr("");
    try {
      setConfirming(true);
      await sendMoney({ to, amount: amountNumber, note, pin });

      // Capture what we just sent (BEFORE reset)
      setSuccessReceipt({
        recipient: to?.trim() || "",
        amount: amountNumber || 0,
      });

      // Success → close modal, clear fields
      setShowConfirm(false);
      setShowSuccess(true);
      setTo("");
      setAmount("");
      setPin("");
      setNote("");

      // ✅ ADDED: trigger both tabs to refresh, then land on Money
      navigation.getParent()?.navigate("Money", { refresh: Date.now() });
      navigation.getParent()?.navigate("Activity", { refresh: Date.now() });
      setTimeout(() => {
        navigation.getParent()?.navigate("Money");
      }, 50);

      setShowSuccess(true);

      // Alert.alert("Success", "Transfer submitted successfully! YO!");  Alert is commented out.
    } catch (e) {
      const raw =
        e?.message || e?.error || e?.msg || (typeof e === "string" ? e : "");
      // Friendly mapping
      const text = /insufficient/i.test(raw)
        ? "Insufficient balance."
        : /recipient|user.*not.*found|not\s*found/i.test(raw)
          ? "Recipient not found."
          : /pin/i.test(raw) && /required/i.test(raw)
            ? pin
              ? "Incorrect PIN. Please try again."
              : "PIN is required."
            : raw || "Transfer failed. Please try again.";
      setErr(text);

      // If it’s any PIN error, close modal so user can re-enter on the form
      if (/pin/i.test(text)) setShowConfirm(false);
    } finally {
      setConfirming(false);
    }
  };

  const sendDisabled = verifying || confirming || !formValid;

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      (async () => {
        try {
          setBalLoading(true);
          const res = await getWalletBalance(); // { balance }
          if (mounted) setBalance(Number(res?.balance || 0));
        } catch (e) {
          // silent: if balance can't load, don't block UI
        } finally {
          if (mounted) setBalLoading(false);
        }
      })();

      return () => {
        mounted = false;
      };
    }, []),
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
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

        <Text style={styles.label}>Amount (₦)</Text>
        <TextInput
          placeholder="0.00"
          placeholderTextColor="#8B939E"
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
        />
        <Text style={styles.label}>Amount (₦)</Text>

        {exceedsBalance && (
          <Text style={styles.error}>
            Insufficient balance. Available: ₦{balance.toLocaleString("en-NG")}
          </Text>
        )}

        <Text style={styles.label}>PIN</Text>
        <TextInput
          placeholder="Enter 4–6 digit PIN"
          placeholderTextColor="#8B939E"
          style={styles.input}
          value={pin}
          onChangeText={setPin}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
        />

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
          onPress={openConfirm}
          activeOpacity={0.85}
          disabled={sendDisabled}
        >
          {verifying || confirming ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.btnText}>Send</Text>
          )}
        </TouchableOpacity>

        {/* ===== Confirm Modal ===== */}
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
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalConfirm]}
                  onPress={confirmSend}
                  activeOpacity={0.85}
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

        {/* ===== Success Modal ===== */}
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
                onPress={() => {
                  setShowSuccess(false);

                  navigation
                    .getParent()
                    ?.navigate("Money", { refresh: Date.now() });
                  navigation
                    .getParent()
                    ?.navigate("Activity", { refresh: Date.now() });

                  setTimeout(() => {
                    navigation.getParent()?.navigate("Money");
                  }, 50);
                }}
              >
                <Text style={styles.modalConfirmText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        {/* ======================== */}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0C", padding: 20 },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 16,
  },

  label: { color: "#B8BFC6", fontSize: 12, marginBottom: 6 },
  input: {
    backgroundColor: "#1A1B1E",
    color: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#26282C",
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

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#121315",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#26282C",
  },
  modalTitle: {
    color: "#FFFFFF",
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
    color: "#FFFFFF",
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
  modalCancel: { backgroundColor: "#1C1D20" },
  modalConfirm: { backgroundColor: "#00FF7F" },
  modalCancelText: { color: "#E6E6E6", fontWeight: "700" },
  modalConfirmText: { color: "#000", fontWeight: "800" },
});
