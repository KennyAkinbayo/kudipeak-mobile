import { useFocusEffect } from "@react-navigation/native";

import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  BackHandler,
  DeviceEventEmitter,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getLinkedBanks } from "../services/banks";
import { getPinStatus, verifyPin } from "../services/security";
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
  const [amountStr, setAmountStr] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPinPad, setShowPinPad] = useState(false);

  const [banks, setBanks] = useState([]);
  const [selectedBankId, setSelectedBankId] = useState(null);
  const [banksLoading, setBanksLoading] = useState(true);

  const [successVisible, setSuccessVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState(
    "Cash added successfully.",
  );

  const amountNumber = useMemo(() => {
    const n = Number(amountStr || 0);
    return Number.isFinite(n) ? n : 0;
  }, [amountStr]);

  const selectedBank = banks.find((b) => b.id === selectedBankId);

  const canContinueAmount = amountNumber > 0 && selectedBankId && !loading;
  const canSubmitPin = pin.length === PIN_LEN && amountNumber > 0 && !loading;

  const insets = useSafeAreaInsets();

  // ==================================================
  // PIN ENFORCEMENT
  // ==================================================

  useEffect(() => {
    navigation.setOptions({
      gestureEnabled: !loading,
    });
  }, [loading]);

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
              next: "AddCash",
            });
          }
        } catch {
          navigation.navigate("PinManagement", {
            mode: "setup",
            next: "AddCash",
          });
        }
      })();

      return () => {
        mounted = false;
      };
    }, [navigation]),
  );
  // prevents swipe back when loading:

  // prevents the backbutton from being pressed if funding Wallet
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (loading) return true; // block back
        return false;
      };

      const sub = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );

      return () => sub.remove();
    }, [loading]),
  );

  // ==================================================
  // LOAD BANKS
  // ==================================================

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      (async () => {
        try {
          setBanksLoading(true);

          const res = await getLinkedBanks();
          const list = Array.isArray(res) ? res : res?.banks || [];

          if (!mounted) return;

          setBanks(list);

          const def = list.find((b) => b?.isDefault);
          const pick = def || list[0] || null;

          setSelectedBankId(pick?.id ?? null);
        } catch (e) {
          console.log("Failed to load banks", e);
        } finally {
          setBanksLoading(false);
        }
      })();

      return () => {
        mounted = false;
      };
    }, []),
  );

  const resetAll = () => {
    setAmountStr("");
    setPin("");
  };

  const appendAmountDigit = (d) => {
    if (loading) return;

    // decimal pressed
    if (d === ".") {
      if (amountStr.includes(".")) return;
      setAmountStr((prev) => (prev ? prev + "." : "0."));
      return;
    }

    // only digits
    if (!/^\d$/.test(d)) return;

    // max 2 decimal places
    if (amountStr.includes(".")) {
      const decimals = amountStr.split(".")[1] || "";

      if (decimals.length >= 2) return;
    }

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

  const appendPinDigit = (d) => {
    if (loading) return;

    setPin((prev) => {
      if (prev.length >= PIN_LEN) return prev;

      const next = prev + d;

      if (next.length === PIN_LEN) {
        setShowPinPad(false);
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

    if ((pinValue || "").length !== PIN_LEN) {
      Alert.alert("PIN required", "Please enter your 4-digit Cash PIN.");
      return;
    }

    try {
      setLoading(true);

      const ok = await verifyPin(pinValue);

      if (!ok) {
        Alert.alert("Incorrect PIN", "Please try again.");
        setPin("");
        return;
      }

      await fundWallet({
        amount: amountNumber,
        pin: pinValue,
        bankId: selectedBankId, // important for Kendulla step
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSuccessMessage(`You added ₦${amountStr} to your wallet.`);

      setSuccessVisible(true);
      // 👇 ADD THIS
      setTimeout(() => {
        DeviceEventEmitter.emit("tx:updated");
      }, 300);
    } catch (e) {
  const message =
    e?.response?.data?.message ||
    e?.response?.data?.error ||
    e?.message ||
    "Something went wrong while adding cash. Please try again.";

  Alert.alert("Add Cash Failed", message);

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
          <Key label="." onPress={() => onDigit(".")} />
          <Key label="0" onPress={() => onDigit("0")} />
          <Key label="⌫" onPress={onBack} />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* BANK SELECTION */}
        <View style={styles.bankCard}>
          <Text style={styles.bankLabel}>Add Cash From</Text>

          {banksLoading ? (
            <ActivityIndicator />
          ) : selectedBank ? (
            <View style={styles.bankRow}>
              <View>
                <Text style={styles.bankName}>{selectedBank.bankName}</Text>
                <Text style={styles.bankMeta}>
                  •••• {selectedBank.accountLast4}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => navigation.navigate("LinkedBanks")}
              >
                <Text style={styles.changeText}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => navigation.navigate("LinkedBanks")}
            >
              <Text style={styles.changeText}>Add Bank</Text>
            </TouchableOpacity>
          )}
        </View>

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

          <Text style={styles.bigAmount}>₦{amountStr || "0"}</Text>

          {renderKeypad("amount")}
        </View>

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 0 }]}>
          <Pressable
            onPress={() => {
              setPin("");
              setShowPinPad(true);
            }}
            disabled={!canContinueAmount}
            style={[
              styles.continueBtn,
              canContinueAmount
                ? styles.continueEnabled
                : styles.continueDisabled,
            ]}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.continueText}>Continue</Text>
            )}
          </Pressable>
        </View>

        <Modal visible={showPinPad} animationType="slide">
          <View style={{ flex: 1, backgroundColor: "#fff" }}>
            {/* HEADER */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 16,
                paddingTop: 24,
                paddingBottom: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  setShowPinPad(false);
                  setPin("");
                }}
              >
                <Text style={{ fontSize: 22 }}>✕</Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 16, fontWeight: "600" }}>
                Confirm your Cash PIN
              </Text>

              <View style={{ width: 24 }} />
            </View>

            {/* AMOUNT */}
            <Text
              style={{
                textAlign: "center",
                fontSize: 32,
                fontWeight: "700",
                marginTop: 10,
              }}
            >
              ₦{amountStr}
            </Text>

            {/* BANK */}
            {selectedBank && (
              <Text
                style={{
                  textAlign: "center",
                  color: "#6B7280",
                  marginBottom: 18,
                  marginTop: 4,
                }}
              >
                From {selectedBank.bankName} •••• {selectedBank.accountLast4}
              </Text>
            )}

            {/* PIN DOTS */}
            <View style={{ marginTop: 24, marginBottom: 40 }}>
              <PinDots value={pin} />
            </View>

            {/* PIN KEYPAD */}
            <View style={{ marginTop: 10 }}>{renderKeypad("pin")}</View>
          </View>
        </Modal>

        <Modal visible={successVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={{ fontSize: 40, textAlign: "center" }}>✅</Text>
              <Text style={styles.modalTitle}>Success</Text>

              <Text style={styles.modalText}>{successMessage}</Text>

              <TouchableOpacity
                onPress={() => {
                  setSuccessVisible(false);
                  resetAll();

                  setTimeout(() => {
                    navigation.goBack();
                  }, 500);
                }}
                style={styles.modalBtn}
              >
                <Text style={styles.modalBtnText}>OK</Text>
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

  bankCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 14,
    margin: 18,
  },

  bankLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 6,
  },

  bankRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  bankName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },

  bankMeta: {
    fontSize: 12,
    color: "#6B7280",
  },

  changeText: {
    color: "#00C853",
    fontWeight: "800",
  },

  content: { flex: 1, paddingHorizontal: 18 },

  presetWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
    columnGap: 12,
  },

  presetBtn: {
    width: "30%",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  presetPressed: { opacity: 0.6 },

  presetText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },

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

  dotEmpty: { borderColor: "#bbb" },

  dotFilled: {
    borderColor: "#000",
    backgroundColor: "#000",
  },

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

  keyText: {
    fontSize: 34,
    fontWeight: "700",
    color: "#000",
  },

  backLink: {
    alignSelf: "center",
    marginTop: 6,
    padding: 10,
  },

  backLinkText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },

  bottomBar: {
    paddingHorizontal: 18,
    paddingBottom: 50,
  },

  continueBtn: {
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
  },

  continueEnabled: {
    backgroundColor: "#00C853",
  },

  continueDisabled: {
    backgroundColor: "#DADADA",
  },

  continueText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#000",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 18,
  },

  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },

  modalText: {
    fontSize: 16,
  },

  modalBtn: {
    marginTop: 20,
    backgroundColor: "#00C853",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignSelf: "flex-end",
  },

  modalBtnText: {
    //color: "#007AFF",
    color: "#000",
    fontWeight: "800",
  },
});
