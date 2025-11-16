import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export default function FundWalletScreen({ navigation }) {
  const [amount, setAmount] = useState("");

  const handleProceed = () => {
    // Later connect to backend or Paystack/Flutterwave
    console.log("Funding ₦" + amount);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fund Your Wallet</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter amount"
        placeholderTextColor="#777"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />
      <TouchableOpacity style={styles.btn} onPress={handleProceed}>
        <Text style={styles.btnText}>Proceed</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0C", padding: 20 },
  title: { fontSize: 20, fontWeight: "700", color: "#fff", marginBottom: 20 },
  input: {
    backgroundColor: "#1A1B1E",
    color: "#fff",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  btn: {
    backgroundColor: "#00FF7F",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { color: "#000", fontWeight: "700", fontSize: 16 },
});
