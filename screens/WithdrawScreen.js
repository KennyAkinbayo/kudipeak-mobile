import React, { useMemo, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withdraw } from "../services/wallet";
import { verifyPin } from "../services/security"; // ✅ ADDED (same pattern as SendMoneyScreen)

export default function WithdrawScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState("amount"); // "amount" | "pin"
  const [amountStr, setAmountStr] = useState("0");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Success modal state
  const [successOpen, setSuccessOpen] = useState(false);
  const [successTitle, setSuccessTitle] = useState("Cash out completed");
  const [successMsg, setSuccessMsg] = useState("");

  const amountNumber = useMemo(() => {
    const n = Number(amountStr);
    return Number.isFinite(n) ? n : 0;
  }, [amountStr]);

  const canContinueAmount = amountNumber > 0 && !loading;
  const canSubmitPin = pin.length === 4 && !loading;

  const formatNaira = (n) => {
    try {
      return `₦${Number(n).toLocaleString("en-NG", {
        maximumFractionDigits: 0,
      })}`;
    } catch {
      return `₦${n}`;
    }
  };

  const resetAll = () => {
    setStep("amount");
    setAmountStr("0");
    setPin("");
    setLoading(false);
  };

  const onAmountKey = (key) => {
    if (loading) return;

    if (key === "back") {
      if (amountStr.length <= 1) return setAmountStr("0");
      const next = amountStr.slice(0, -1);
      return setAmountStr(next === "" ? "0" : next);
    }

    if (!/^\d$/.test(key)) return;

    if (amountStr === "0") return setAmountStr(key);
    if (amountStr.length >= 9) return;

    setAmountStr((prev) => prev + key);
  };

  const submitWithdraw = async (pinValue) => {
    if (loading) return;

    if (!amountNumber || amountNumber <= 0) {
      Alert.alert("Invalid amount", "Enter a valid amount.");
      return;
    }
    if (!pinValue || pinValue.length !== 4) {
      Alert.alert("PIN required", "Enter your 4-digit PIN.");
      return;
    }

    try {
      setLoading(true);

      // ✅ NEW: verify PIN first (same “magic” as SendMoneyScreen)
      const ok = await verifyPin(pinValue);
      if (!ok) {
        Alert.alert("Incorrect PIN", "Please try again.");
        setPin("");
        return; // ❌ stop here, do NOT call withdraw
      }

      await withdraw({
        amount: amountNumber,
        pin: pinValue,
        note: "",
      });

      // ✅ show modal instead of Alert
      setSuccessTitle("Cash out completed");
      setSuccessMsg(
        `${formatNaira(amountNumber)} has been queued for cash out.`
      );
      setSuccessOpen(true);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Cash out failed. Please try again.";
      Alert.alert("Cash out failed", msg);
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  const onPinKey = async (key) => {
    if (loading) return;

    if (key === "back") {
      if (pin.length === 0) return;
      setPin((prev) => prev.slice(0, -1));
      return;
    }

    if (!/^\d$/.test(key)) return;
    if (pin.length >= 4) return;

    const nextPin = pin + key;
    setPin(nextPin);

    if (nextPin.length === 4) {
      await submitWithdraw(nextPin);
    }
  };

  const goToPinStep = () => {
    if (!canContinueAmount) return;
    setStep("pin");
    setPin("");
  };

  const closeSuccess = () => {
    setSuccessOpen(false);
    resetAll();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {step === "amount" ? (
          <>
            <Text style={styles.bigAmount}>{formatNaira(amountNumber)}</Text>

            <View style={styles.keypadWrap}>
              <Keypad onKey={onAmountKey} disabled={loading} />
            </View>

            <BottomButton
              label="Continue"
              enabled={canContinueAmount}
              loading={loading}
              onPress={goToPinStep}
              bottomInset={insets.bottom}
            />
          </>
        ) : (
          <>
            <Text style={styles.pinTitle}>Confirm your Cash PIN</Text>
            <PinDots value={pin} />

            <View style={styles.keypadWrap}>
              <Keypad onKey={onPinKey} disabled={loading} showDot={false} />
            </View>

            <TouchableOpacity
              style={styles.secondaryBack}
              onPress={() => {
                if (loading) return;
                setStep("amount");
                setPin("");
              }}
              disabled={loading}
            >
              <Text style={styles.secondaryBackText}>Back</Text>
            </TouchableOpacity>

            <BottomButton
              label="Continue"
              enabled={canSubmitPin}
              loading={loading}
              onPress={() => submitWithdraw(pin)}
              bottomInset={insets.bottom}
            />
          </>
        )}

        {/* ✅ Success Modal */}
        <Modal
          visible={successOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setSuccessOpen(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setSuccessOpen(false)}
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.45)",
              justifyContent: "center",
              alignItems: "center",
              padding: 18,
            }}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {}}
              style={{
                width: "100%",
                maxWidth: 420,
                backgroundColor: "#FFF",
                borderRadius: 18,
                padding: 18,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "900",
                  color: "#000",
                  marginBottom: 10,
                }}
              >
                {successTitle}
              </Text>

              <Text
                style={{
                  fontSize: 14,
                  color: "#333",
                  lineHeight: 18,
                  marginBottom: 16,
                }}
              >
                {successMsg}
              </Text>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={closeSuccess}
                style={{
                  backgroundColor: "#00C853",
                  paddingVertical: 14,
                  borderRadius: 999,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ color: "#000", fontSize: 14, fontWeight: "900" }}
                >
                  OK
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

function PinDots({ value }) {
  const filled = value.length;
  return (
    <View style={styles.dotsRow}>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={[styles.dot, i < filled ? styles.dotFilled : styles.dotEmpty]}
        />
      ))}
    </View>
  );
}

function Keypad({ onKey, disabled, showDot = false }) {
  const keys = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    [showDot ? "." : "", "0", "back"],
  ];

  return (
    <View style={styles.keypad}>
      {keys.map((row, rIdx) => (
        <View key={rIdx} style={styles.keypadRow}>
          {row.map((k, idx) => {
            if (k === "") return <View key={idx} style={styles.keyCell} />;

            const label = k === "back" ? "⌫" : k;
            return (
              <TouchableOpacity
                key={idx}
                style={styles.keyCell}
                onPress={() => onKey(k)}
                disabled={disabled}
                activeOpacity={0.6}
              >
                <Text style={styles.keyText}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function BottomButton({ label, enabled, loading, onPress, bottomInset = 0 }) {
  return (
    <View
      style={[styles.bottomButtonWrap, { paddingBottom: bottomInset + 12 }]}
    >
      <TouchableOpacity
        style={[
          styles.bottomButton,
          enabled ? styles.bottomButtonOn : styles.bottomButtonOff,
        ]}
        onPress={onPress}
        disabled={!enabled || loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text
            style={[
              styles.bottomButtonText,
              enabled ? styles.bottomButtonTextOn : styles.bottomButtonTextOff,
            ]}
          >
            {label}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingTop: 14,
  },

  bigAmount: {
    textAlign: "center",
    fontSize: 64,
    fontWeight: "800",
    color: "#000",
    marginTop: 18,
    marginBottom: 22,
  },

  pinTitle: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginTop: 22,
    marginBottom: 14,
  },

  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 14,
    marginBottom: 18,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  dotEmpty: { backgroundColor: "transparent", borderColor: "#CFCFCF" },
  dotFilled: { backgroundColor: "#000", borderColor: "#000" },

  keypadWrap: { flex: 1, justifyContent: "flex-start" },
  keypad: { marginTop: 10 },
  keypadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  keyCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  keyText: { fontSize: 34, fontWeight: "500", color: "#000" },

  bottomButtonWrap: {},
  bottomButton: {
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomButtonOn: { backgroundColor: "#00C853" },
  bottomButtonOff: { backgroundColor: "#D8D8D8" },
  bottomButtonText: { fontSize: 18, fontWeight: "700" },
  bottomButtonTextOn: { color: "#000" },
  bottomButtonTextOff: { color: "#9B9B9B" },

  secondaryBack: { alignSelf: "center", paddingVertical: 10 },
  secondaryBackText: { color: "#666", fontSize: 16, fontWeight: "600" },
});
