import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getPinStatus, verifyPin } from "../services/security"; // ✅ keep
import { withdraw } from "../services/wallet";

// ✅ NEW: banks services (no backend change)
import { getLinkedBanks, setDefaultBank } from "../services/banks";

export default function WithdrawScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const [amountStr, setAmountStr] = useState("0");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  // show Pin pad
  const [showPinPad, setShowPinPad] = useState(false);

  // ✅ banks
  const [banksLoading, setBanksLoading] = useState(true);
  const [banks, setBanks] = useState([]);
  const [selectedBankId, setSelectedBankId] = useState(null);
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const [settingDefault, setSettingDefault] = useState(false);

  // ✅ Success modal state
  const [successOpen, setSuccessOpen] = useState(false);
  const [successTitle, setSuccessTitle] = useState("Cash out completed");
  const [successMsg, setSuccessMsg] = useState("");

  // 🔒 PIN Guard — PASTE THIS HERE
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

  const amountNumber = useMemo(() => {
    const n = Number(amountStr);
    return Number.isFinite(n) ? n : 0;
  }, [amountStr]);

  const formatNaira = (n) => {
    try {
      return `₦${Number(n).toLocaleString("en-NG", {
        maximumFractionDigits: 0,
      })}`;
    } catch {
      return `₦${n}`;
    }
  };

  const loadBanks = useCallback(async () => {
    try {
      setBanksLoading(true);
      const res = await getLinkedBanks();
      const list = Array.isArray(res) ? res : res?.banks || [];

      setBanks(list);

      // prefer default bank; else first
      const def = list.find((b) => b?.isDefault);
      const pick = def || list[0] || null;
      setSelectedBankId(pick?.id ?? null);
    } catch (e) {
      // don’t crash withdraw screen
      console.log("[WITHDRAW] loadBanks failed:", e?.message ?? e);
      setBanks([]);
      setSelectedBankId(null);
    } finally {
      setBanksLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBanks();
    }, [loadBanks]),
  );

  // 🔒 Enforce PIN existence before allowing Withdraw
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
              next: "Withdraw",
            });
          }
        } catch {
          navigation.navigate("PinManagement", {
            mode: "setup",
            next: "Withdraw",
          });
        }
      })();

      return () => {
        mounted = false;
      };
    }, [navigation]),
  );

  const selectedBank = useMemo(() => {
    if (!selectedBankId) return null;
    return banks.find((b) => b?.id === selectedBankId) || null;
  }, [banks, selectedBankId]);

  const canContinueAmount =
    amountNumber > 0 && !loading && !settingDefault && !!selectedBankId;

  const canSubmitPin = pin.length === 4 && !loading && !settingDefault;

  // ✅ NEW: disable keypad when no bank exists (and while banks are loading)
  const amountKeypadDisabled =
    loading ||
    settingDefault ||
    banksLoading ||
    !selectedBankId ||
    (Array.isArray(banks) && banks.length === 0);

  const resetAll = () => {
    setAmountStr("0");
    setPin("");
    setLoading(false);
  };

  const onAmountKey = (key) => {
    // ✅ NEW: block input if no bank linked / loading
    if (amountKeypadDisabled) return;

    if (key === "back") {
      if (amountStr.length <= 1) return setAmountStr("0");
      const next = amountStr.slice(0, -1);
      return setAmountStr(next === "" ? "0" : next);
    }

    if (key === ".") {
      // prevent multiple dots
      if (amountStr.includes(".")) return;

      return setAmountStr((prev) => prev + ".");
    }

    if (!/^\d$/.test(key)) return;

    if (amountStr.includes(".")) {
      const decimals = amountStr.split(".")[1] || "";

      if (decimals.length >= 2) return;
    }

    if (amountStr === "0") return setAmountStr(key);
    if (amountStr.length >= 9) return;

    setAmountStr((prev) => prev + key);
  };

  const ensureDefaultSelected = async () => {
    // If user picked a bank that isn't default, set it as default so backend uses it.
    if (!selectedBank) return true;

    // already default? nothing to do
    if (selectedBank?.isDefault) return true;

    try {
      setSettingDefault(true);
      await setDefaultBank(selectedBank.id);
      // refresh list so flags update
      await loadBanks();
      return true;
    } catch (e) {
      const msg =
        e?.response?.data?.error || e?.message || "Could not set default bank.";
      Alert.alert("Error", msg);
      return false;
    } finally {
      setSettingDefault(false);
    }
  };

  const submitWithdraw = async (pinValue) => {
    if (loading || settingDefault) return;

    if (!selectedBankId) {
      Alert.alert("No bank linked", "Please add a bank account first.");
      return;
    }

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

      // ✅ ensure selected bank is default before calling withdraw (no API change)
      const okDefault = await ensureDefaultSelected();
      if (!okDefault) return;

      // ✅ verify PIN first (same “magic” as SendMoneyScreen)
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
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSuccessTitle("Cash out completed");

      const bankLine = selectedBank
        ? `to ${selectedBank.bankName} •••• ${
            selectedBank.accountLast4 || "----"
          }`
        : "";
      setSuccessMsg(`₦${amountStr} has been queued for cash out ${bankLine}.`);
      setSuccessOpen(true);
    } catch (e) {
      // ✅ show clearer backend errors when present
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.message ||
        "Cash out failed. Please try again.";

      // If backend says no bank
      if (e?.response?.data?.code === "NO_LINKED_BANK") {
        Alert.alert("Add a bank", msg, [
          { text: "Cancel", style: "cancel" },
          {
            text: "Add bank",
            onPress: () => navigation.navigate("LinkedBanks"),
          },
        ]);
      } else {
        Alert.alert("Cash out failed", msg);
      }

      setPin("");
    } finally {
      setLoading(false);
    }
  };

  const onPinKey = async (key) => {
    if (loading || settingDefault) return;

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

  const closeSuccess = () => {
    setSuccessOpen(false);
    resetAll();
    navigation.goBack();
  };

  const openAddBank = () => navigation.navigate("LinkedBanks");

  const pickBank = async (bankId) => {
    setSelectedBankId(bankId);
    setBankPickerOpen(false);
    // don’t call setDefault yet — we do it right before continue/withdraw
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* ✅ Withdraw-to bank card */}
        <View style={styles.bankCard}>
          <Text style={styles.bankCardTitle}>Withdraw to</Text>

          {banksLoading ? (
            <View style={styles.bankRow}>
              <ActivityIndicator />
              <Text style={styles.bankMuted}>Loading banks…</Text>
            </View>
          ) : banks.length === 0 ? (
            <View style={styles.bankRowBetween}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.bankName}>No bank linked</Text>
                <Text style={styles.bankMuted}>
                  Add a bank account before withdrawing.
                </Text>
              </View>

              <TouchableOpacity
                onPress={openAddBank}
                activeOpacity={0.85}
                style={styles.addBankBtn}
                disabled={loading || settingDefault}
              >
                <Text style={styles.addBankText}>Add bank</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.bankRowBetween}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.bankName}>
                  {selectedBank?.bankName || "Select bank"}
                </Text>
                <Text style={styles.bankMuted}>
                  {selectedBank?.accountName
                    ? `${selectedBank.accountName} •••• ${
                        selectedBank.accountLast4 || "----"
                      }`
                    : `•••• ${selectedBank?.accountLast4 || "----"}`}
                  {selectedBank?.isDefault ? "  • Default" : ""}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setBankPickerOpen(true)}
                activeOpacity={0.85}
                style={styles.changeBtn}
                disabled={loading || settingDefault}
              >
                <Text style={styles.changeText}>Change</Text>
                <Ionicons name="chevron-down" size={16} color="#111827" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* AMOUNT */}
        <Text style={styles.bigAmount}>₦{amountStr}</Text>

        {/* KEYPAD */}
        <View style={styles.keypadWrap}>
          <Keypad onKey={onAmountKey} disabled={amountKeypadDisabled} showDot />
        </View>

        {/* CONTINUE BUTTON */}
        <BottomButton
          label="Continue"
          enabled={canContinueAmount}
          loading={loading || settingDefault}
          onPress={() => {
            setPin("");
            setShowPinPad(true);
          }}
          bottomInset={insets.bottom}
        />

        {/* ✅ Bank Picker Modal */}
        <Modal
          visible={bankPickerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setBankPickerOpen(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setBankPickerOpen(false)}
            style={styles.modalOverlay}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {}}
              style={styles.modalCard}
            >
              <Text style={styles.modalTitle}>Choose bank</Text>

              {banks.map((b) => {
                const active = b?.id === selectedBankId;
                return (
                  <TouchableOpacity
                    key={String(b.id)}
                    onPress={() => pickBank(b.id)}
                    activeOpacity={0.85}
                    style={[
                      styles.bankPickRow,
                      active && styles.bankPickRowActive,
                    ]}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={styles.bankPickName}>
                        {b.bankName} {b.isDefault ? "• Default" : ""}
                      </Text>
                      <Text style={styles.bankPickMeta}>
                        {b.accountName} •••• {b.accountLast4 || "----"}
                      </Text>
                    </View>
                    {active ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#00C853"
                      />
                    ) : (
                      <Ionicons
                        name="ellipse-outline"
                        size={20}
                        color="#CFCFCF"
                      />
                    )}
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                onPress={openAddBank}
                activeOpacity={0.9}
                style={styles.modalAddBtn}
              >
                <Text style={styles.modalAddText}>+ Add another bank</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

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
              <TouchableOpacity
                onPress={() => {
                  setShowPinPad(false);
                  setPin("");
                }}
              >
                <Text style={{ fontSize: 20 }}>✕</Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 16, fontWeight: "600" }}>Enter PIN</Text>

              <View style={{ width: 24 }} />
            </View>

            {/* AMOUNT */}
            <Text
              style={{
                textAlign: "center",
                fontSize: 36,
                fontWeight: "800",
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
                  marginBottom: 16,
                }}
              >
                To {selectedBank.bankName} ••••{" "}
                {selectedBank.accountLast4 || "----"}
              </Text>
            )}

            {/* PIN DOTS */}
            <PinDots value={pin} />

            {/* KEYPAD */}
            <Keypad
              onKey={async (key) => {
                if (loading) return;

                if (key === "back") {
                  setPin((prev) => prev.slice(0, -1));
                  return;
                }

                if (!/^\d$/.test(key)) return;

                if (pin.length < 4) {
                  const nextPin = pin + key;
                  setPin(nextPin);

                  if (nextPin.length === 4) {
                    await submitWithdraw(nextPin);
                    setShowPinPad(false);
                  }
                }
              }}
            />
          </View>
        </Modal>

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
            style={styles.modalOverlay}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {}}
              style={styles.successCard}
            >
              <Text style={styles.successTitle}>{successTitle}</Text>

              <Text style={styles.successMsg}>{successMsg}</Text>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={closeSuccess}
                style={styles.successBtn}
              >
                <Text style={styles.successBtnText}>OK</Text>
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
    <View style={[styles.keypad, disabled && styles.keypadDisabled]}>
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
                <Text
                  style={[styles.keyText, disabled && styles.keyTextDisabled]}
                >
                  {label}
                </Text>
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

  // ✅ bank card
  bankCard: {
    borderWidth: 1,
    borderColor: "#E6E6E6",
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    backgroundColor: "#FFFFFF",
  },
  bankCardTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#6B7280",
    marginBottom: 10,
  },
  bankRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  bankRowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bankName: { fontSize: 16, fontWeight: "900", color: "#111827" },
  bankMuted: { marginTop: 3, fontSize: 12.5, color: "#6B7280" },
  addBankBtn: {
    backgroundColor: "#00C853",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  addBankText: { color: "#000", fontWeight: "900", fontSize: 13 },
  changeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F1F5F9",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  changeText: { color: "#111827", fontWeight: "900", fontSize: 13 },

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
  // ✅ NEW: optional dim container slightly (digits do the main job)
  keypadDisabled: { opacity: 0.55 },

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
  // ✅ NEW: grey out digits when disabled
  keyTextDisabled: { color: "#9B9B9B" },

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

  // ✅ modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#000",
    marginBottom: 10,
  },
  bankPickRow: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  bankPickRowActive: { borderColor: "#00C853" },
  bankPickName: { fontSize: 14.5, fontWeight: "900", color: "#111827" },
  bankPickMeta: { marginTop: 2, fontSize: 12.5, color: "#6B7280" },
  modalAddBtn: {
    marginTop: 4,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalAddText: { color: "#00A84A", fontWeight: "900" },

  // ✅ success
  successCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 18,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#000",
    marginBottom: 10,
  },
  successMsg: {
    fontSize: 14,
    color: "#333",
    lineHeight: 18,
    marginBottom: 16,
  },
  successBtn: {
    backgroundColor: "#00C853",
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: "center",
  },
  successBtnText: { color: "#000", fontSize: 14, fontWeight: "900" },
});
