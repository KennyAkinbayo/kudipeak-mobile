// tappay/screens/AddBankScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { addLinkedBank } from "../services/banks";

const BANK_OPTIONS = [
  { id: "firstbank", name: "First Bank of Nigeria" },
  { id: "access", name: "Access Bank" },
  { id: "sterling", name: "Sterling Bank" },
];

export default function AddBankScreen({ navigation }) {
  const [selectedId, setSelectedId] = useState(BANK_OPTIONS[0].id);
  const [accountNumber, setAccountNumber] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedBank = BANK_OPTIONS.find((b) => b.id === selectedId);

  const onSave = async () => {
    if (!selectedBank) {
      Alert.alert("Error", "Please select a bank.");
      return;
    }
    const trimmed = accountNumber.trim();
    if (!trimmed || trimmed.length < 8) {
      Alert.alert(
        "Invalid account",
        "Please enter a valid account number (at least 8 digits)."
      );
      return;
    }

    try {
      setSaving(true);
      await addLinkedBank({
        bankName: selectedBank.name,
        accountNumber: trimmed,
      });

      Alert.alert("Success", "Bank added successfully.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Unable to add bank. Please try again.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0B0B0C" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Add Cash-out Bank</Text>

        {/* Bank list */}
        <Text style={styles.sectionLabel}>Choose your bank</Text>
        {BANK_OPTIONS.map((bank) => {
          const active = bank.id === selectedId;
          return (
            <TouchableOpacity
              key={bank.id}
              style={[styles.bankRow, active && styles.bankRowActive]}
              onPress={() => setSelectedId(bank.id)}
              activeOpacity={0.85}
            >
              <View style={styles.radioOuter}>
                {active && <View style={styles.radioInner} />}
              </View>
              <Text style={styles.bankName}>{bank.name}</Text>
            </TouchableOpacity>
          );
        })}

        {/* Account number */}
        <Text style={[styles.sectionLabel, { marginTop: 20 }]}>
          Account number
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Enter account number"
          placeholderTextColor="#8B939E"
          keyboardType="number-pad"
          value={accountNumber}
          onChangeText={setAccountNumber}
        />

        <TouchableOpacity
          style={[styles.primaryBtn, saving && { opacity: 0.6 }]}
          onPress={onSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.primaryBtnText}>Add Cash-out Bank</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 16,
  },
  sectionLabel: {
    color: "#B8BFC6",
    fontSize: 12,
    marginBottom: 8,
  },

  bankRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#121315",
    borderWidth: 1,
    borderColor: "#26282C",
    marginBottom: 8,
  },
  bankRowActive: {
    borderColor: "#00FF7F",
    backgroundColor: "#13201A",
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#555",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#00FF7F",
  },
  bankName: {
    color: "#E6E6E6",
    fontSize: 14,
    fontWeight: "700",
  },

  input: {
    backgroundColor: "#1A1B1E",
    color: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#26282C",
    marginBottom: 16,
  },

  primaryBtn: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  primaryBtnText: {
    color: "#000",
    fontWeight: "900",
    fontSize: 16,
  },
});
