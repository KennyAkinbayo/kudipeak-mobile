// tappay/screens/TermsOfServiceScreen.js
import { useHeaderHeight } from "@react-navigation/elements";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TermsOfServiceScreen() {
  const headerHeight = useHeaderHeight(); // ✅ prevents top content sliding behind header

  return (
    <SafeAreaView style={styles.page} edges={["bottom"]}>
      <ScrollView
        style={styles.page}
        contentContainerStyle={[
          styles.content,

          // ✅ fixes the "space / hiding behind header" when scrolling up
          { paddingTop: headerHeight - 210 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.meta}>Last updated: December 30, 2025</Text>

        <Section title="Agreement">
          <P>
            These Terms of Service (“Terms”) govern your use of the KudiPeak
            mobile application and related services (the “Service”). By using
            KudiPeak, you agree to these Terms. If you do not agree, do not use
            the Service.
          </P>
        </Section>

        <Section title="Eligibility">
          <P>
            You must use KudiPeak in compliance with applicable laws and only
            for lawful purposes. You are responsible for ensuring that your use
            of the Service is permitted in your location.
          </P>
        </Section>

        <Section title="Your Account">
          <Bullet>
            You are responsible for the information you provide and keeping it
            accurate.
          </Bullet>
          <Bullet>
            You are responsible for keeping your device, password, and PIN
            secure.
          </Bullet>
          <Bullet>
            Do not share your PIN, OTP, or verification codes. KudiPeak support
            will never ask for them.
          </Bullet>
        </Section>

        <Section title="Wallet Services">
          <P>
            KudiPeak enables wallet-to-wallet transfers, transfers to bank
            accounts, and funding of your KudiPeak wallet from your bank (where
            supported). Features may vary by location, banking partners, and
            availability.
          </P>
          <P>
            KudiPeak may apply limits to transactions and account activity.
            Limits may depend on your account status and may change over time.
          </P>
        </Section>

        <Section title="Transactions and Accuracy">
          <Bullet>
            Confirm recipient details before sending money. Transactions sent to
            the wrong recipient may be difficult or impossible to recover.
          </Bullet>
          <Bullet>
            Transactions may fail or be delayed due to network, bank, or
            third-party service issues.
          </Bullet>
        </Section>

        <Section title="Prohibited Activities">
          <P>
            You agree not to use KudiPeak for illegal or harmful activities,
            including:
          </P>
          <Bullet>Fraud, money laundering, or terrorist financing.</Bullet>
          <Bullet>
            Unauthorized access, hacking, or interference with the Service.
          </Bullet>
          <Bullet>
            Sending money on behalf of others in a way that violates the law.
          </Bullet>
          <Bullet>
            Any activity that infringes intellectual property or violates
            others’ rights.
          </Bullet>
        </Section>

        <Section title="Verification (KYC)">
          <P>
            KudiPeak may require identity verification to increase limits or
            unlock certain features. If verification is required and you do not
            complete it, your account may remain limited.
          </P>
        </Section>

        <Section title="Fees">
          <P>
            Fees, if any, will be disclosed within the app before you complete a
            transaction. Third-party fees (e.g., bank fees) may also apply.
          </P>
        </Section>

        <Section title="Suspension and Termination">
          <P>
            We may suspend or terminate access to the Service if we reasonably
            believe you violated these Terms, pose a security risk, or if
            required by law. We may also limit features to protect you and the
            Service.
          </P>
        </Section>

        <Section title="Disclaimers">
          <P>
            The Service is provided on an “as is” and “as available” basis. We
            do not guarantee uninterrupted or error-free operation. KudiPeak is
            not responsible for delays or failures caused by banks, networks, or
            third parties outside our control.
          </P>
        </Section>

        <Section title="Limitation of Liability">
          <P>
            To the maximum extent permitted by law, KudiPeak will not be liable
            for indirect, incidental, special, consequential, or punitive
            damages. Our total liability for any claim related to the Service
            will not exceed the amount of fees you paid to KudiPeak for the
            relevant transaction (if any) or a reasonable amount as permitted by
            law.
          </P>
        </Section>

        <Section title="Changes to the Service or Terms">
          <P>
            We may update the Service and these Terms from time to time. If we
            make material changes, we will update the “Last updated” date and
            may provide notice within the app.
          </P>
        </Section>

        <Section title="Contact">
          <P>For questions or support, contact: support@kudipeak.app</P>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------- Small helpers ---------- */
function Section({ title, children }) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={styles.h2}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}
function P({ children }) {
  return <Text style={styles.p}>{children}</Text>;
}
function Bullet({ children }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },

  // ✅ SAME bottom-padding behavior as AccountStatements / About / HelpSupport
  content: {
    padding: 16,
    paddingBottom: Platform.OS === "android" ? 96 : 48,
  },

  title: { fontSize: 20, fontWeight: "900", color: "#111111" },
  meta: { marginTop: 6, fontSize: 12, color: "#6B7280" },

  h2: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "900",
    color: "#111111",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEFF3",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  p: { fontSize: 13, lineHeight: 19, color: "#374151", marginBottom: 10 },

  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  bulletDot: { marginRight: 8, fontSize: 18, color: "#111111", marginTop: -1 },
  bulletText: { flex: 1, fontSize: 13, lineHeight: 19, color: "#374151" },
});
