// tappay/screens/PrivacyPolicyScreen.js
import React from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";

export default function PrivacyPolicyScreen() {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Privacy Policy</Text>
      <Text style={styles.meta}>Last updated: December 30, 2025</Text>

      <Section title="Overview">
        <P>
          TapPay (“we”, “us”, “our”) respects your privacy. This Privacy Policy
          explains what information we collect, why we collect it, how we use
          it, and the choices you have when using the TapPay mobile application
          and related services (the “Service”).
        </P>
        <P>
          If you do not agree with this Privacy Policy, please do not use the
          Service.
        </P>
      </Section>

      <Section title="Information We Collect">
        <SubTitle>1) Information you provide</SubTitle>
        <Bullet>
          Account information (e.g., name, email, phone number where
          applicable).
        </Bullet>
        <Bullet>
          Profile details you choose to add (e.g., cash tag/handle).
        </Bullet>
        <Bullet>
          Support messages and information you submit when you contact us.
        </Bullet>

        <SubTitle>2) Transaction and usage information</SubTitle>
        <Bullet>
          Wallet activity (transfers, cash-out, funding activity), amounts,
          timestamps, and recipients.
        </Bullet>
        <Bullet>
          App usage data such as screens viewed and basic interaction logs (for
          troubleshooting and improving the app).
        </Bullet>

        <SubTitle>3) Device and technical information</SubTitle>
        <Bullet>
          Device identifiers and app identifiers (to secure the Service and
          prevent fraud).
        </Bullet>
        <Bullet>
          IP address, device type, operating system version, and crash logs (to
          diagnose problems).
        </Bullet>
      </Section>

      <Section title="How We Use Information">
        <Bullet>To create and manage your account.</Bullet>
        <Bullet>To provide wallet services and process transactions.</Bullet>
        <Bullet>
          To prevent fraud and secure accounts (including PIN-protected
          actions).
        </Bullet>
        <Bullet>
          To comply with applicable laws and respond to lawful requests.
        </Bullet>
        <Bullet>
          To improve the app, fix issues, and provide customer support.
        </Bullet>
      </Section>

      <Section title="Sharing of Information">
        <P>
          We do not sell your personal information. We may share information
          only as necessary to provide the Service, including:
        </P>
        <Bullet>
          Service providers (e.g., payment processors, bank transfer partners,
          hosting providers) who help run TapPay.
        </Bullet>
        <Bullet>
          Compliance and legal requirements (e.g., to comply with law,
          regulation, court order, or to protect users and TapPay).
        </Bullet>
        <Bullet>
          Business changes (e.g., if TapPay is involved in a merger,
          acquisition, or asset sale, information may be transferred as part of
          that transaction).
        </Bullet>
      </Section>

      <Section title="Security">
        <P>
          We use reasonable administrative, technical, and organizational
          measures to help protect your information. However, no method of
          transmission or storage is 100% secure. You are responsible for
          keeping your device, password, and PIN confidential. TapPay support
          will never ask for your PIN or verification codes.
        </P>
      </Section>

      <Section title="Data Retention">
        <P>
          We keep information as long as needed to provide the Service, comply
          with legal obligations, resolve disputes, and enforce agreements. Some
          transaction records may be retained for compliance and audit purposes.
        </P>
      </Section>

      <Section title="Your Choices">
        <Bullet>You may update certain profile details in the app.</Bullet>
        <Bullet>
          You can contact us to request access, correction, or deletion where
          applicable, subject to legal and compliance requirements.
        </Bullet>
        <Bullet>
          You can stop using the Service at any time. Uninstalling the app does
          not automatically delete your data.
        </Bullet>
      </Section>

      <Section title="Children’s Privacy">
        <P>
          TapPay is not intended for children. We do not knowingly collect
          personal information from children.
        </P>
      </Section>

      <Section title="International Users">
        <P>
          TapPay is designed primarily for users in Nigeria. If you access the
          Service from outside Nigeria, your information may be processed in
          Nigeria or other locations where our service providers operate.
        </P>
      </Section>

      <Section title="Changes to this Policy">
        <P>
          We may update this Privacy Policy from time to time. If we make
          material changes, we will update the “Last updated” date and may
          provide additional notice within the app.
        </P>
      </Section>

      <Section title="Contact Us">
        <P>
          If you have questions about this Privacy Policy, contact TapPay
          Support:
        </P>
        <P>support@tappay.com</P>
      </Section>
    </ScrollView>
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
function SubTitle({ children }) {
  return <Text style={styles.h3}>{children}</Text>;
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
  content: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: "900", color: "#111111" },
  meta: { marginTop: 6, fontSize: 12, color: "#6B7280" },

  h2: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "900",
    color: "#111111",
  },
  h3: {
    marginTop: 10,
    marginBottom: 6,
    fontSize: 12,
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
