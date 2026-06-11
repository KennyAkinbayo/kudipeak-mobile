import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getPinStatus, verifyPin } from "../services/security"; // ✅ ADDED: same as SendMoneyScreen :contentReference[oaicite:2]{index=2}
import { fundWallet } from "../services/wallet";

const PRESETS = [500, 1000, 2000, 5000, 10000, 20000];
const PIN_LEN = 4;

function formatNaira(n) {
  const num = Number(n || 0);
  return `₦${num.toLocaleString("en-NG")}`;
}

function PinDots({ value }) {
  const filled = Math.min(value.length, PIN_LEN);
  return (
    <View style={styles.dotsRow}>
      {Array.from({ length: PIN_LEN }).map((_, i) => (
        <View
          key={i}
          style={[styles.dot, i < filled ? styles.dotFilled : styles.dotEmpty]}
        />
      ))}
    </View>
  );
}

function Key({ label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.key,
        pressed && !disabled ? styles.keyPressed : null,
        disabled ? styles.keyDisabled : null,
      ]}
    >
      <Text style={styles.keyText}>{label}</Text>
    </Pressable>
  );
}

export default function AddCashScreen({ navigation }) {
  const [step, setStep] = useState("amount"); // "amount" | "pin"
  const [amountStr, setAmountStr] = useState(""); // digits only
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const [successVisible, setSuccessVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState(
    "Cash added successfully.",
  );

  const amountNumber = useMemo(() => {
    const n = Number(amountStr || 0);
    return Number.isFinite(n) ? n : 0;
  }, [amountStr]);

  const canContinueAmount = amountNumber > 0 && !loading;
  const canSubmitPin = pin.length === PIN_LEN && amountNumber > 0 && !loading;

  const resetAll = () => {
    setStep("amount");
    setAmountStr("");
    setPin("");
  };

  const appendAmountDigit = (d) => {
    if (loading) return;
    const next = (amountStr + d).replace(/^0+(\d)/, "$1");
    setAmountStr(next);
  };

  const backspaceAmount = () => {
    if (loading) return;
    setAmountStr((s) => s.slice(0, -1));
  };

  const pickPreset = (v) => {
    if (loading) return;
    setAmountStr(String(v));
  };

  const goToPin = async () => {
    if (!canContinueAmount) return;

    try {
      const hasPin = await getPinStatus();

      if (!hasPin) {
        Alert.alert(
          "Set Your Cash PIN",
          "You must create a 4-digit Cash PIN before making transactions.",
          [
            {
              text: "Set PIN",
              onPress: () =>
                navigation.navigate("PinManagement", {
                  redirectTo: "AddCash",
                }),
            },
          ],
        );
        return;
      }

      setPin("");
      setStep("pin");
    } catch (e) {
      Alert.alert("Error", "Unable to check PIN status.");
    }
  };

  const appendPinDigit = (d) => {
    if (loading) return;

    setPin((prev) => {
      if (prev.length >= PIN_LEN) return prev;

      const next = prev + d;

      // auto-submit once pin is complete
      if (next.length === PIN_LEN) {
        setTimeout(() => submitFund(next), 0);
      }

      return next;
    });
  };

  const backspacePin = () => {
    if (loading) return;
    setPin((s) => s.slice(0, -1));
  };

  const submitFund = async (pinValue = pin) => {
    if (loading) return;
    if (amountNumber <= 0) return;

    if ((pinValue || "").length !== PIN_LEN) {
      Alert.alert("PIN required", "Please enter your 4-digit Cash PIN.");
      return;
    }

    try {
      setLoading(true);

      // ✅ NEW: verify PIN first (same pattern as SendMoneyScreen)
      const ok = await verifyPin(pinValue); // :contentReference[oaicite:3]{index=3}
      if (!ok) {
        Alert.alert("Incorrect PIN", "Please try again.");
        setPin("");
        return; // ❌ stop here, do NOT call fundWallet
      }

      // ✅ only fund when PIN is verified
      await fundWallet({ amount: amountNumber, pin: pinValue }); // :contentReference[oaicite:4]{index=4}

      setSuccessMessage("Cash added successfully.");
      setSuccessVisible(true);
    } catch (e) {
      Alert.alert(
        "Error",
        e?.response?.data?.message || e?.message || "Unable to add cash.",
      );
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  const renderKeypad = (mode) => {
    const onDigit = mode === "amount" ? appendAmountDigit : appendPinDigit;
    const onBack = mode === "amount" ? backspaceAmount : backspacePin;

    return (
      <View style={styles.keypad}>
        <View style={styles.keypadRow}>
          <Key label="1" onPress={() => onDigit("1")} />
          <Key label="2" onPress={() => onDigit("2")} />
          <Key label="3" onPress={() => onDigit("3")} />
        </View>
        <View style={styles.keypadRow}>
          <Key label="4" onPress={() => onDigit("4")} />
          <Key label="5" onPress={() => onDigit("5")} />
          <Key label="6" onPress={() => onDigit("6")} />
        </View>
        <View style={styles.keypadRow}>
          <Key label="7" onPress={() => onDigit("7")} />
          <Key label="8" onPress={() => onDigit("8")} />
          <Key label="9" onPress={() => onDigit("9")} />
        </View>
        <View style={styles.keypadRow}>
          {mode === "amount" ? (
            <Key label="." onPress={() => {}} disabled />
          ) : (
            <View style={styles.key} />
          )}
          <Key label="0" onPress={() => onDigit("0")} />
          <Key label="⌫" onPress={onBack} />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* STEP 1: AMOUNT */}
        {step === "amount" && (
          <View style={styles.content}>
            <View style={styles.presetWrap}>
              {PRESETS.map((v) => (
                <Pressable
                  key={v}
                  onPress={() => pickPreset(v)}
                  style={({ pressed }) => [
                    styles.presetBtn,
                    pressed ? styles.presetPressed : null,
                  ]}
                >
                  <Text style={styles.presetText}>{formatNaira(v)}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.bigAmount}>{formatNaira(amountNumber)}</Text>

            {renderKeypad("amount")}
          </View>
        )}

        {/* STEP 2: PIN */}
        {step === "pin" && (
          <View style={styles.content}>
            <Text style={styles.bigAmount}>{formatNaira(amountNumber)}</Text>

            <Text style={styles.pinTitle}>Confirm your Cash PIN</Text>
            <PinDots value={pin} />

            <Pressable
              onPress={() =>
                Alert.alert(
                  "Help",
                  "If you forgot your PIN, go to Profile → Security (PIN).",
                )
              }
              style={styles.helpBtn}
            >
              <Text style={styles.helpText}>Help</Text>
            </Pressable>

            {renderKeypad("pin")}

            <Pressable
              onPress={() => {
                if (!loading) {
                  setPin("");
                  setStep("amount");
                }
              }}
              style={styles.backLink}
            >
              <Text style={styles.backLinkText}>Back</Text>
            </Pressable>
          </View>
        )}

        {/* Bottom Continue button */}
        <View style={styles.bottomBar}>
          <Pressable
            onPress={() => {
              if (step === "amount") goToPin();
              else submitFund();
            }}
            disabled={step === "amount" ? !canContinueAmount : !canSubmitPin}
            style={({ pressed }) => [
              styles.continueBtn,
              (step === "amount" ? !canContinueAmount : !canSubmitPin)
                ? styles.continueDisabled
                : styles.continueEnabled,
              pressed ? styles.continuePressed : null,
            ]}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.continueText}>Continue</Text>
            )}
          </Pressable>
        </View>

        {/* Success Modal */}
        <Modal
          visible={successVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setSuccessVisible(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.55)",
              justifyContent: "center",
              padding: 18,
            }}
          >
            <View
              style={{
                backgroundColor: "#fff",
                borderRadius: 12,
                padding: 18,
              }}
            >
              <Text
                style={{ fontSize: 20, fontWeight: "700", marginBottom: 8 }}
              >
                Success
              </Text>
              <Text style={{ fontSize: 16 }}>{successMessage}</Text>

              <TouchableOpacity
                onPress={() => {
                  setSuccessVisible(false);
                  resetAll();
                  navigation.goBack();
                }}
                style={{
                  alignSelf: "flex-end",
                  marginTop: 16,
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                }}
              >
                <Text style={{ color: "#007AFF", fontWeight: "700" }}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, backgroundColor: "#fff" },

  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    justifyContent: "flex-start",
  },

  presetWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
    columnGap: 12,
    marginTop: 6,
  },
  presetBtn: {
    width: "30%",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  presetPressed: { opacity: 0.6 },
  presetText: { fontSize: 18, fontWeight: "700", color: "#000" },

  bigAmount: {
    textAlign: "center",
    fontSize: 74,
    fontWeight: "900",
    color: "#000",
    marginTop: 24,
    marginBottom: 10,
  },

  pinTitle: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: "800",
    color: "#000",
    marginTop: 6,
  },

  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginTop: 14,
    marginBottom: 10,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 999,
    borderWidth: 2,
  },
  dotEmpty: { borderColor: "#bbb", backgroundColor: "transparent" },
  dotFilled: { borderColor: "#000", backgroundColor: "#000" },

  helpBtn: {
    alignSelf: "center",
    paddingVertical: 10,
    paddingHorizontal: 34,
    borderRadius: 22,
    backgroundColor: "#eee",
    marginBottom: 10,
  },
  helpText: { color: "#000", fontSize: 18, fontWeight: "700" },

  keypad: {
    marginTop: 6,
    paddingHorizontal: 12,
  },
  keypadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 14,
  },
  key: {
    width: "30%",
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  keyPressed: { opacity: 0.5 },
  keyDisabled: { opacity: 0.2 },
  keyText: { fontSize: 34, fontWeight: "700", color: "#000" },

  backLink: { alignSelf: "center", marginTop: 6, padding: 10 },
  backLinkText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },

  bottomBar: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    paddingTop: 10,
  },
  continueBtn: {
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  continueEnabled: { backgroundColor: "#00C853" },
  continueDisabled: { backgroundColor: "#DADADA" },
  continuePressed: { opacity: 0.85 },
  continueText: { fontSize: 20, fontWeight: "800", color: "#000" },
});
