// tappay/screens/AddBankScreen.js
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  addLinkedBank,
  fetchNigerianBanks,
  getLinkedBanks,
  resolveBankAccount,
} from "../services/banks";

export default function AddBankScreen({ navigation }) {
  const [banks, setBanks] = useState([]);
  const [loadingBanks, setLoadingBanks] = useState(true);

  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState("");

  const [selectedBankCode, setSelectedBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  const [accountName, setAccountName] = useState("");
  const [resolving, setResolving] = useState(false);

  // ✅ UX states
  const [showError, setShowError] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // ✅ linked banks cache (for duplicate checking)
  const [linkedBanks, setLinkedBanks] = useState([]);
  const [loadingLinkedBanks, setLoadingLinkedBanks] = useState(true);

  // ✅ prevent double submit
  const [submitting, setSubmitting] = useState(false);

  const searchInputRef = useRef(null);
  const errorTimerRef = useRef(null);

  // Load Paystack banks list (once)
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoadingBanks(true);
        console.log("[BANKS] Starting fetch...");
        const data = await fetchNigerianBanks();
        console.log("[BANKS] Result:", data);
        if (mounted) setBanks(Array.isArray(data) ? data : []);
      } catch (e) {
        console.log(
          "[BANKS] ERROR:",
          e?.response?.status,
          e?.response?.data,
          e?.message,
        );

        if (mounted) setBanks([]);
      } finally {
        if (mounted) setLoadingBanks(false);
      }
    })();

    return () => {
      mounted = false;
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    };
  }, []);

  // ✅ load linked banks (every time screen becomes active)
  const loadLinkedBanks = useCallback(async () => {
    try {
      setLoadingLinkedBanks(true);
      const res = await getLinkedBanks();

      // supports: [] OR {banks:[...]}
      const list = Array.isArray(res) ? res : res?.banks;

      setLinkedBanks(Array.isArray(list) ? list : []);
    } catch (e) {
      console.log("Failed to load linked banks:", e?.message || e);
      setLinkedBanks([]);
    } finally {
      setLoadingLinkedBanks(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLinkedBanks();
    }, [loadLinkedBanks]),
  );

  // Dedupe banks defensively
  const uniqueBanks = useMemo(() => {
    const map = new Map();
    for (const b of banks) {
      if (!b) continue;
      const code = String(b.code ?? "").trim();
      const name = String(b.name ?? "").trim();
      if (!code || !name) continue;
      if (!map.has(code)) map.set(code, { code, name });
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [banks]);

  const selectedBank = useMemo(() => {
    return (
      uniqueBanks.find((b) => String(b.code) === String(selectedBankCode)) ||
      null
    );
  }, [uniqueBanks, selectedBankCode]);

  const filteredBanks = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    if (!q) return uniqueBanks;
    return uniqueBanks.filter((b) => b.name.toLowerCase().includes(q));
  }, [uniqueBanks, bankSearch]);

  const canResolve = !!selectedBankCode && accountNumber.length === 10;

  // ✅ duplicate detection (frontend)
  const isDuplicate = useMemo(() => {
    const bankCode = String(selectedBankCode || "").trim();
    const acct = String(accountNumber || "")
      .replace(/\D/g, "")
      .slice(0, 10);
    if (!bankCode || acct.length !== 10) return false;

    const last4 = acct.slice(-4);

    return (linkedBanks || []).some((b) => {
      const bCode = String(b?.bankCode ?? b?.bank_code ?? b?.code ?? "").trim();

      const bAcct = String(b?.accountNumber ?? b?.account_number ?? "")
        .replace(/\D/g, "")
        .slice(0, 10);

      const bLast4 = String(
        b?.accountLast4 ??
          b?.account_last4 ??
          b?.last4 ??
          b?.account_last_4 ??
          "",
      ).replace(/\D/g, "");

      const sameBank = bCode && bCode === bankCode;
      const sameAcct = bAcct && bAcct.length === 10 && bAcct === acct;
      const sameLast4 = bLast4 && bLast4 === last4;

      return sameBank && (sameAcct || sameLast4);
    });
  }, [linkedBanks, selectedBankCode, accountNumber]);

  const handleResolve = async () => {
    if (!canResolve) return;

    try {
      setResolving(true);
      setAccountName("");

      const res = await resolveBankAccount(accountNumber, selectedBankCode);

      const name =
        res?.accountName ||
        res?.account_name ||
        res?.data?.account_name ||
        res?.data?.accountName ||
        "";

      if (!name) {
        Alert.alert(
          "Not verified",
          "Please enter a valid account number and wait for the account name to appear.",
        );
        return;
      }

      setAccountName(name);
    } catch (e) {
      console.log("Resolve failed:", e?.response?.data || e?.message || e);

      const msg = e?.response?.data?.message || e?.response?.data?.error || "";

      if (
        msg.toLowerCase().includes("limit") ||
        msg.toLowerCase().includes("paystack")
      ) {
        Alert.alert(
          "Verification unavailable",
          "Bank verification is temporarily unavailable. Please try again later.",
        );
      } else {
        Alert.alert(
          "Not verified",
          "Unable to verify account details. Please check the account number and bank.",
        );
      }
    } finally {
      setResolving(false);
    }
  };

  // Auto-resolve when ready (skip if duplicate)
  useEffect(() => {
    if (canResolve && !isDuplicate) handleResolve();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBankCode, accountNumber, isDuplicate]);

  const handleAddBank = async () => {
    if (submitting) return;

    if (!selectedBank) return Alert.alert("Missing", "Please select a bank.");
    if (accountNumber.length !== 10)
      return Alert.alert("Invalid", "Account number must be 10 digits.");

    if (isDuplicate) {
      return Alert.alert(
        "Already linked",
        "This bank account is already linked.",
      );
    }

    if (!accountName) {
      return Alert.alert(
        "Not verified",
        "Please verify the account name first.",
      );
    }

    try {
      setSubmitting(true);

      const result = await addLinkedBank({
        bankName: selectedBank.name,
        bankCode: String(selectedBank.code),
        accountNumber,
        accountName,
      });

      if (result?.duplicate) {
        return Alert.alert(
          "Already linked",
          result?.message || "This bank account is already linked.",
        );
      }

      Alert.alert("Success", "Bank linked successfully.", [
        {
          text: "OK",
          onPress: () => {
            // ✅ go back; LinkedBanksScreen useFocusEffect will refresh
            navigation.goBack();
          },
        },
      ]);
    } catch (e) {
      const status = e?.response?.status;
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.message ||
        "Failed to link bank";

      if (status === 409) {
        Alert.alert("Already linked", msg || "This bank is already linked.");
        // refresh local cache in case it was added elsewhere
        loadLinkedBanks();
        return;
      }

      console.log("Add bank failed:", e?.response?.data || e?.message || e);
      Alert.alert("Error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const openBankPicker = () => {
    setBankPickerOpen(true);
    setTimeout(() => {
      searchInputRef.current?.focus?.();
    }, 250);
  };

  const closeBankPicker = () => {
    setBankPickerOpen(false);
    setBankSearch("");
  };

  const addDisabled =
    !accountName ||
    isDuplicate ||
    resolving ||
    loadingLinkedBanks ||
    submitting;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Add Cash-out Bank</Text>

          {/* Bank dropdown */}
          <Text style={styles.label}>Bank name</Text>
          <Pressable onPress={openBankPicker} style={styles.dropdown}>
            <Text
              style={[styles.dropdownText, !selectedBank && styles.placeholder]}
            >
              {selectedBank ? selectedBank.name : "Select bank"}
            </Text>
            <Text style={styles.chev}>▾</Text>
          </Pressable>

          {loadingBanks ? (
            <View style={styles.row}>
              <ActivityIndicator />
              <Text style={styles.muted}>Loading banks…</Text>
            </View>
          ) : null}

          {/* Account number */}
          <Text style={[styles.label, { marginTop: 14 }]}>Account number</Text>
          <TextInput
            value={accountNumber}
            keyboardType="number-pad"
            maxLength={10}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            style={[
              styles.input,
              isFocused && styles.inputFocused,
              (showError || isDuplicate) && styles.inputError,
            ]}
            onChangeText={(t) => {
              const value = t.replace(/[^0-9]/g, "").slice(0, 10);
              setAccountNumber(value);

              setShowError(false);
              if (errorTimerRef.current) clearTimeout(errorTimerRef.current);

              if (value.length > 0 && value.length < 10) {
                errorTimerRef.current = setTimeout(() => {
                  setShowError(true);
                }, 1200);
              }

              setAccountName("");
            }}
          />

          {/* Resolve state */}
          <View style={styles.resolveRow}>
            {resolving ? <ActivityIndicator /> : null}

            {accountName ? (
              <Text style={styles.resolveText}>
                Account name: {accountName}
              </Text>
            ) : null}

            {canResolve && !accountName && !isDuplicate ? (
              <Text style={styles.resolveText}>Verifying…</Text>
            ) : null}
          </View>

          {showError ? (
            <Text style={styles.errorText}>
              Account number should be 10 characters
            </Text>
          ) : null}

          {isDuplicate ? (
            <Text style={styles.errorText}>
              This account is already linked to your profile
            </Text>
          ) : null}

          <Pressable
            onPress={handleAddBank}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              addDisabled && styles.buttonDisabled,
            ]}
            disabled={addDisabled}
          >
            <Text style={styles.buttonText}>
              {loadingLinkedBanks
                ? "Checking…"
                : submitting
                  ? "Adding…"
                  : "Add Cash-out Bank"}
            </Text>
          </Pressable>
        </View>

        {/* Modal: bank search + list */}
        <Modal
          visible={bankPickerOpen}
          transparent
          animationType="slide"
          onRequestClose={closeBankPicker}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.sheet}>
              <View style={styles.sheetHeader}>
                <Pressable onPress={closeBankPicker} hitSlop={10}>
                  <Text style={styles.close}>×</Text>
                </Pressable>
                <Text style={styles.sheetTitle}>Bank name</Text>
                <View style={{ width: 24 }} />
              </View>

              <View style={styles.searchBox}>
                <TextInput
                  ref={searchInputRef}
                  value={bankSearch}
                  onChangeText={setBankSearch}
                  placeholder="Search"
                  placeholderTextColor="#888"
                  style={styles.searchInput}
                />
                {bankSearch.length > 0 ? (
                  <Pressable onPress={() => setBankSearch("")} hitSlop={10}>
                    <Text style={styles.clear}>×</Text>
                  </Pressable>
                ) : null}
              </View>

              <FlatList
                data={filteredBanks}
                keyExtractor={(item) => String(item.code)}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setSelectedBankCode(String(item.code));
                      closeBankPicker();
                      setShowError(false);
                      setAccountName("");
                    }}
                    style={styles.bankRow}
                  >
                    <Text style={styles.bankName}>{item.name}</Text>
                    <Text style={styles.arrow}>›</Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>
                    {loadingBanks ? "Loading…" : "No banks match your search."}
                  </Text>
                }
              />
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: "#0b0b0b" },
  card: {
    margin: 16,
    padding: 16,
    backgroundColor: "#121212",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1f1f1f",
  },
  title: { color: "#fff", fontSize: 18, fontWeight: "700", marginBottom: 14 },

  label: { color: "#cfcfcf", marginBottom: 8, fontSize: 13 },

  dropdown: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    backgroundColor: "#0f0f0f",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownText: { color: "#fff", fontSize: 15, flex: 1 },
  placeholder: { color: "#8d8d8d" },
  chev: { color: "#9a9a9a", marginLeft: 10, fontSize: 18 },

  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    backgroundColor: "#0f0f0f",
    paddingHorizontal: 14,
    color: "#fff",
    fontSize: 15,
  },
  inputFocused: {
    borderColor: "#22c55e",
    borderWidth: 2,
  },
  inputError: {
    borderColor: "#ef4444",
    borderWidth: 2,
  },

  row: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  muted: { color: "#9a9a9a" },

  resolveRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  resolveText: { color: "#cfcfcf", flex: 1 },

  errorText: {
    color: "#ef4444",
    marginTop: 6,
    fontSize: 13,
  },

  button: {
    marginTop: 18,
    height: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#12b76a",
  },
  buttonPressed: { opacity: 0.9 },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: "#071b10", fontWeight: "800", fontSize: 16 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
    maxHeight: "82%",
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  close: { fontSize: 26, color: "#111", width: 24, textAlign: "left" },
  sheetTitle: { fontSize: 16, fontWeight: "700", color: "#111" },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#d7d7d7",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginTop: 8,
    marginBottom: 8,
  },
  searchInput: { flex: 1, color: "#111", fontSize: 15 },
  clear: { fontSize: 20, color: "#666", paddingHorizontal: 6 },

  bankRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bankName: { fontSize: 15, color: "#111" },
  arrow: { fontSize: 22, color: "#12b76a" },
  emptyText: { paddingVertical: 16, textAlign: "center", color: "#666" },
});
