// tappay/screens/HelpSupportScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";

export default function HelpSupportScreen() {
  const openEmail = () => {
    Linking.openURL("mailto:support@tappay.ng?subject=TapPay%20Support");
  };

  const openWhatsApp = () => {
    // placeholder – update to real number later
    const phone = "+2348000000000";
    const msg = encodeURIComponent("Hello TapPay support, I need help with...");
    Linking.openURL(`https://wa.me/${phone}?text=${msg}`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Help & Support</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Contact us</Text>
        <Text style={styles.text}>
          Reach out to our support team if you have issues with your TapPay
          account, transfers or cash-out.
        </Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={openEmail}>
          <Text style={styles.primaryBtnText}>Email support@tappay.ng</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={openWhatsApp}>
          <Text style={styles.secondaryBtnText}>Chat on WhatsApp</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick answers</Text>

        <View style={styles.faqItem}>
          <Text style={styles.faqQ}>Where is my transfer?</Text>
          <Text style={styles.faqA}>
            Most transfers are instant. If it has been more than 10 minutes and
            the money has not arrived, contact support with the transaction
            reference.
          </Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.faqQ}>I forgot my PIN</Text>
          <Text style={styles.faqA}>
            You can reset your PIN from the Security screen. For security
            reasons we never show your current PIN.
          </Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.faqQ}>My account looks suspicious</Text>
          <Text style={styles.faqA}>
            Freeze your account by changing your password immediately, then
            contact support so we can review your recent activity.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0C" },
  content: { padding: 16, paddingBottom: 32 },
  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 14,
  },
  card: {
    backgroundColor: "#121315",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#26282C",
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
  },
  text: { color: "#B8BFC6", fontSize: 13, lineHeight: 18, marginBottom: 10 },
  primaryBtn: {
    backgroundColor: "#00FF7F",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  primaryBtnText: { color: "#000", fontWeight: "900", fontSize: 14 },
  secondaryBtn: {
    backgroundColor: "#1C1D20",
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#2E3237",
  },
  secondaryBtnText: { color: "#E6E6E6", fontWeight: "800", fontSize: 13 },
  faqItem: { marginTop: 10 },
  faqQ: { color: "#FFFFFF", fontWeight: "700", marginBottom: 2, fontSize: 13 },
  faqA: { color: "#9AA0A6", fontSize: 12, lineHeight: 18 },
});
