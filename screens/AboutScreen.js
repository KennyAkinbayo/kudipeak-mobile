// tappay/screens/AboutScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Ionicons } from "@expo/vector-icons";

export default function AboutScreen() {
  const appName = "TapPay";
  const tagline = "Money made simple.";
  const versionText = "0.1.0";
  const buildText = "beta";
  const environmentText = "Test mode";

  const supportEmail = "support@tappay.com"; // change later
  const website = "https://tappay.com"; // change later
  const navigation = useNavigation();

  const address = [
    "House 2, Road 1, Property Development Corporation",
    "Oyo State, Off Basorun Akobo",
    "Ibadan, Nigeria",
  ];

  const legalText =
    "TapPay helps you send money wallet-to-wallet, transfer to bank accounts, and fund your TapPay wallet from your bank (where supported). " +
    "TapPay may require identity verification to increase limits and unlock certain features. " +
    "Never share your PIN, OTP, or verification codes with anyone. TapPay support will never request them. " +
    "Transactions may be delayed or fail due to network/provider issues. " +
    "TapPay is not responsible for losses caused by incorrect recipient details, user negligence, or sharing credentials. " +
    "By using TapPay, you agree to our Terms of Service and Privacy Policy (coming soon).";

  const openLink = async (url) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) throw new Error("Cannot open");
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        "Unavailable",
        "This action is not available on your device right now."
      );
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {/* Top identity */}
      <View style={styles.top}>
        <View style={styles.logoWrap}>
          <Image
            source={require("../assets/logo/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.appName}>{appName}</Text>
        <Text style={styles.tagline}>{tagline}</Text>

        <View style={styles.badgesRow}>
          <Badge icon="shield-checkmark" label="Secure" />
          <Badge icon="swap-horizontal" label="Transfers" />
          <Badge icon="card" label="Banking" />
        </View>
      </View>

      {/* About */}
      <SectionTitle icon="information-circle" title="About" />
      <Card>
        <Text style={styles.bodyText}>
          TapPay is a simple wallet designed for fast money movement. Transfer
          from wallet to wallet, send to bank accounts, and fund your TapPay
          wallet from your bank (where supported).
        </Text>
      </Card>

      {/* App Details */}
      <SectionTitle icon="apps" title="App Details" />
      <Card>
        <Row
          icon="pricetag"
          label="Version"
          value={`${versionText} (${buildText})`}
          onPress={null}
        />
        <Divider />
        <Row
          icon="flask"
          label="Environment"
          value={environmentText}
          onPress={null}
        />
        <Divider />
        <Row icon="location" label="Country" value="Nigeria" onPress={null} />
      </Card>

      {/* Features */}
      <SectionTitle icon="sparkles" title="What TapPay can do" />
      <Card>
        <BulletRow icon="repeat" text="Wallet-to-wallet transfer" />
        <BulletRow icon="cash" text="Transfer to bank accounts" />
        <BulletRow
          icon="arrow-down-circle"
          text="Fund wallet from bank (where supported)"
        />
        <BulletRow icon="receipt" text="Transaction history and receipts" />
        <BulletRow icon="key" text="PIN-protected transfers" />
      </Card>

      {/* Support */}
      <SectionTitle icon="help-circle" title="Support" />
      <Card>
        <Row
          icon="mail"
          label="Email"
          value={supportEmail}
          onPress={() => openLink(`mailto:${supportEmail}`)}
          showChevron
        />
        <Divider />
        <Row
          icon="globe"
          label="Website"
          value="tappay.com"
          onPress={() => openLink(website)}
          showChevron
        />
        <Divider />
        <Row
          icon="chatbubbles"
          label="Help"
          value="Coming soon"
          onPress={() =>
            Alert.alert("Coming soon", "In-app support is coming soon.")
          }
          showChevron
        />
      </Card>

      {/* Address */}
      <SectionTitle icon="home" title="Office" />
      <Card>
        {address.map((line, idx) => (
          <Text
            key={idx}
            style={[styles.bodyText, idx > 0 && { marginTop: 4 }]}
          >
            {line}
          </Text>
        ))}
      </Card>

      {/* Legal */}
      <SectionTitle icon="document-text" title="Legal" />
      <Card>
        <Text style={styles.bodyText}>{legalText}</Text>

        <View style={styles.legalLinks}>
          <Pill
            icon="reader"
            label="Terms of Service"
            onPress={() => navigation.navigate("TermsOfService")}
          />
          <Pill
            icon="lock-closed"
            label="Privacy "
            onPress={() => navigation.navigate("PrivacyPolicy")}
          />
        </View>

        <View style={styles.tipRow}>
          <Ionicons name="warning" size={16} color="#111111" />
          <Text style={styles.tipText}>
            Tip: Never share your PIN or verification codes. TapPay support will
            never ask for them.
          </Text>
        </View>
      </Card>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © {new Date().getFullYear()} TapPay
        </Text>
        <Text style={styles.footerSub}>
          Built for speed, safety, and simplicity.
        </Text>
      </View>
    </ScrollView>
  );
}

/* ---------------- small components ---------------- */

function Card({ children }) {
  return <View style={styles.card}>{children}</View>;
}

function SectionTitle({ icon, title }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Ionicons name={icon} size={16} color="#111111" />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

function Row({ icon, label, value, onPress, showChevron }) {
  const Wrap = onPress ? TouchableOpacity : View;
  return (
    <Wrap style={styles.row} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.rowLeft}>
        <View style={styles.iconBubble}>
          <Ionicons name={icon} size={16} color="#111111" />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>

      <View style={styles.rowRight}>
        <Text style={styles.rowValue} numberOfLines={1}>
          {value}
        </Text>
        {showChevron ? (
          <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
        ) : null}
      </View>
    </Wrap>
  );
}

function BulletRow({ icon, text }) {
  return (
    <View style={styles.bulletRow}>
      <View style={styles.bulletIcon}>
        <Ionicons name={icon} size={16} color="#111111" />
      </View>
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  );
}

function Badge({ icon, label }) {
  return (
    <View style={styles.badge}>
      <Ionicons name={icon} size={14} color="#111111" />
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

function Pill({ icon, label, onPress }) {
  return (
    <TouchableOpacity
      style={styles.pill}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Ionicons name={icon} size={14} color="#111111" />
      <Text style={styles.pillText}>{label}</Text>
    </TouchableOpacity>
  );
}

/* ---------------- styles ---------------- */

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 16, paddingBottom: 28 },

  top: { alignItems: "center", paddingTop: 6, paddingBottom: 8 },
  logoWrap: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEFF3",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  logo: { width: 44, height: 44 },

  appName: { fontSize: 22, fontWeight: "900", color: "#111111" },
  tagline: { marginTop: 4, fontSize: 12, color: "#6B7280" },

  badgesRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#ECEFF3",
    backgroundColor: "#FFFFFF",
  },
  badgeText: { fontSize: 12, fontWeight: "800", color: "#111111" },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 13, fontWeight: "900", color: "#111111" },

  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEFF3",
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },

  bodyText: {
    fontSize: 13,
    lineHeight: 19,
    color: "#374151",
    paddingVertical: 10,
  },

  divider: { height: 1, backgroundColor: "#F1F5F9" },

  row: {
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  iconBubble: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEFF3",
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { fontSize: 13, fontWeight: "800", color: "#111111" },

  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 12,
  },
  rowValue: { fontSize: 13, color: "#0F766E", maxWidth: 190 },

  bulletRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },
  bulletIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEFF3",
    alignItems: "center",
    justifyContent: "center",
  },
  bulletText: { flex: 1, fontSize: 13, color: "#374151" },

  legalLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingBottom: 10,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#ECEFF3",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  pillText: { fontSize: 12, fontWeight: "800", color: "#111111" },

  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 12,
    paddingBottom: 10,
  },
  tipText: { flex: 1, fontSize: 12, lineHeight: 18, color: "#6B7280" },

  footer: { alignItems: "center", marginTop: 18 },
  footerText: { fontSize: 12, color: "#6B7280" },
  footerSub: { marginTop: 4, fontSize: 12, color: "#9CA3AF" },
});
