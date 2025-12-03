// tappay/screens/AboutScreen.js
import React from "react";
import { View, Text, StyleSheet, Image, ScrollView } from "react-native";

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.logoWrap}>
          <Image
            source={require("../assets/logo/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.appName}>TapPay</Text>
        <Text style={styles.appSubtitle}>Simple money for everyday life.</Text>
        <Text style={styles.version}>Version 0.1.0 (dev)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>What is TapPay?</Text>
        <Text style={styles.text}>
          TapPay is a simple wallet app designed for Nigeria. Send money,
          receive payments, and cash out to your bank — all in a few taps.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Company</Text>
        <Text style={styles.text}>TapPay Technologies (demo project)</Text>
        <Text style={styles.text}>Lagos · Abuja · Remote</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Legal</Text>
        <Text style={styles.text}>
          By using TapPay you agree to our Terms of Service and Privacy Policy.
          This app is currently in test mode and not for real financial use.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0C" },
  content: { padding: 16, paddingBottom: 32 },
  header: {
    alignItems: "center",
    marginBottom: 18,
  },
  logoWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#1E2B25",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  logo: { width: 42, height: 42 },
  appName: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  appSubtitle: { color: "#9AA0A6", fontSize: 12, marginTop: 2 },
  version: { color: "#6F767E", fontSize: 11, marginTop: 4 },
  card: {
    backgroundColor: "#121315",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#26282C",
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 6,
  },
  text: { color: "#B8BFC6", fontSize: 13, lineHeight: 18 },
});
