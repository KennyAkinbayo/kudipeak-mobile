// tappay/screens/HelpSupportScreen.jsx  (rename folder path as needed)
import { Ionicons } from "@expo/vector-icons";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { useMemo } from "react";
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HelpSupportScreen() {
  const navigation = useNavigation();
  const headerHeight = useHeaderHeight(); // ✅ prevents top content sliding behind header

  // Change these anytime
  const appName = "KudiPeak";
  const supportEmail = "support@kudipeak.com"; // placeholder
  const supportPhone = "+234 080 000 0000"; // placeholder

  const appDetails = useMemo(
    () => ({
      version: "0.1.0 (beta)",
      environment: "Test mode",
      country: "Nigeria",
    }),
    [],
  );

  const go = (routeName, params) => {
    // Safe navigation: if route not registered, show a friendly alert
    try {
      navigation.navigate(routeName, params);
    } catch (e) {
      Alert.alert("Coming soon", "This page is not available yet.");
    }
  };

  const openMail = async () => {
    const url = `mailto:${supportEmail}?subject=${encodeURIComponent(
      `${appName} Support`,
    )}`;
    try {
      const can = await Linking.canOpenURL(url);
      if (!can) throw new Error("Cannot open mail client");
      await Linking.openURL(url);
    } catch {
      Alert.alert("Unable to open email", `Email: ${supportEmail}`);
    }
  };

  const openPhone = async () => {
    const url = `tel:${supportPhone.replace(/\s+/g, "")}`;
    try {
      const can = await Linking.canOpenURL(url);
      if (!can) throw new Error("Cannot open dialer");
      await Linking.openURL(url);
    } catch {
      Alert.alert("Unable to call", `Phone: ${supportPhone}`);
    }
  };

  const Row = ({
    icon,
    title,
    subtitle,
    onPress,
    rightText,
    danger,
    disabled,
  }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={disabled ? undefined : onPress}
      style={[
        styles.row,
        disabled && { opacity: 0.5 },
        danger && styles.rowDanger,
      ]}
    >
      <View style={styles.rowLeft}>
        <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
          <Ionicons
            name={icon}
            size={18}
            color={danger ? "#B42318" : "#111827"}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.rowTitle, danger && styles.rowTitleDanger]}>
            {title}
          </Text>
          {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
        </View>
      </View>

      <View style={styles.rowRight}>
        {!!rightText && <Text style={styles.rightText}>{rightText}</Text>}
        <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
      </View>
    </TouchableOpacity>
  );

  const Section = ({ title, children }) => (
    <View style={{ marginTop: 18 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );

  return (
    // ✅ Keep bottom safe area; we offset content with headerHeight
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          // ✅ prevents header overlap (your "icon hiding behind" issue)
          { paddingTop: headerHeight - 210 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          {/* <Text style={styles.headerTitle}>Help & Support</Text> */}
          <Text style={styles.headerSubtitle}>
            Get help with transfers, banks, limits, and account settings.
          </Text>
        </View>

        {/* Quick Actions */}
        <Section title="Quick actions">
          <Row
            icon="bug-outline"
            title="Report a problem"
            subtitle="Tell us what happened and attach a screenshot."
            onPress={() => go("ReportProblemScreen")}
          />
          <Divider />
          <Row
            icon="help-circle-outline"
            title="FAQs"
            subtitle="Quick answers to common questions."
            onPress={() => go("FaqScreen")}
          />
          <Divider />
          <Row
            icon="chatbubble-ellipses-outline"
            title="Contact support"
            subtitle="Email or call us for help."
            onPress={() => go("ContactSupportScreen")}
          />
        </Section>

        {/* Topics */}
        <Section title="Support topics">
          <Row
            icon="swap-horizontal-outline"
            title="Transfers"
            subtitle="Wallet-to-wallet and bank transfers"
            onPress={() => go("HelpTopicScreen", { topic: "transfers" })}
          />
          <Divider />
          <Row
            icon="business-outline"
            title="Linked banks"
            subtitle="Add, remove, or troubleshoot bank linking"
            onPress={() => go("HelpTopicScreen", { topic: "banks" })}
          />
          <Divider />
          <Row
            icon="speedometer-outline"
            title="Limits"
            subtitle="Sending & cash-out limits"
            onPress={() => go("Limits")}
          />
          <Divider />
          <Row
            icon="shield-checkmark-outline"
            title="Security (PIN)"
            subtitle="Require PIN and manage PIN"
            onPress={() => go("Security")}
          />
          <Divider />
          <Row
            icon="person-circle-outline"
            title="Account"
            subtitle="Profile, identity verification, and privacy"
            onPress={() => go("HelpTopicScreen", { topic: "account" })}
          />
        </Section>

        {/* Contact */}
        <Section title="Contact">
          <Row
            icon="mail-outline"
            title="Email"
            subtitle={supportEmail}
            onPress={openMail}
          />
          <Divider />
          <Row
            icon="call-outline"
            title="Phone"
            subtitle={supportPhone}
            onPress={openPhone}
          />
        </Section>

        {/* Legal */}
        <Section title="Legal">
          <Row
            icon="document-text-outline"
            title="Terms of Service"
            subtitle="Read our terms"
            onPress={() => go("TermsOfService")}
          />
          <Divider />
          <Row
            icon="lock-closed-outline"
            title="Privacy Policy"
            subtitle="How we handle your data"
            onPress={() => go("PrivacyPolicy")}
          />
        </Section>

        {/* App details */}
        <Section title="App details">
          <Row
            icon="pricetag-outline"
            title="App name"
            rightText={appName}
            onPress={() => {}}
            disabled
          />
          <Divider />
          <Row
            icon="information-circle-outline"
            title="Version"
            rightText={appDetails.version}
            onPress={() => {}}
            disabled
          />
          <Divider />
          <Row
            icon="flask-outline"
            title="Environment"
            rightText={appDetails.environment}
            onPress={() => {}}
            disabled
          />
          <Divider />
          <Row
            icon="location-outline"
            title="Country"
            rightText={appDetails.country}
            onPress={() => {}}
            disabled
          />
        </Section>

        {/* Footer note */}
        <Text style={styles.footerNote}>
          Tip: If something fails, screenshot the page and use “Report a
          problem”.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },

  // ✅ Same pattern as your AccountStatements / About:
  // bottom padding avoids the phone/tab bar icons
  content: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "android" ? 96 : 48,
  },

  header: { paddingTop: 14 },
  headerTitle: { fontSize: 28, fontWeight: "800", color: "#111827" },
  headerSubtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 8,
    letterSpacing: 0.2,
  },

  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },

  row: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowDanger: { backgroundColor: "#FEF3F2" },

  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapDanger: { backgroundColor: "#FEE4E2" },

  rowTitle: { fontSize: 15, fontWeight: "700", color: "#111827" },
  rowTitleDanger: { color: "#B42318" },
  rowSubtitle: { marginTop: 2, fontSize: 12.5, color: "#6B7280" },

  rowRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  rightText: { fontSize: 13, color: "#6B7280" },

  divider: { height: 1, backgroundColor: "#E5E7EB" },

  footerNote: {
    marginTop: 16,
    fontSize: 12.5,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 18,
  },
});
