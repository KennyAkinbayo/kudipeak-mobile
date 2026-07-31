// navigation/RootNavigator.js
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthStack from "./AuthStack";
import MainTabs from "./MainTabs";

import { Text, TouchableOpacity, View } from "react-native";
import OnboardingScreen from "../screens/OnboardingScreen";
import SplashScreen from "../screens/SplashScreen";

// your screens (keep your existing imports — just ensure paths are correct)
import AboutScreen from "../screens/AboutScreen";
import AccountStatementsScreen from "../screens/AccountStatementsScreen";
import AddBankScreen from "../screens/AddBankScreen";
import AddCashScreen from "../screens/AddCashScreen";
import AppearanceScreen from "../screens/AppearanceScreen";
import ChangePasswordScreen from "../screens/ChangePasswordScreen";
import ContactSupportScreen from "../screens/ContactSupportScreen";
import DocumentsScreen from "../screens/DocumentsScreen";
import FaqScreen from "../screens/FaqScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import ForgotPinScreen from "../screens/ForgotPinScreen";
import HelpSupportScreen from "../screens/HelpSupportScreen";
import HelpTopicScreen from "../screens/HelpTopicScreen";
import LimitsScreen from "../screens/LimitsScreen";
import LinkedBanksScreen from "../screens/LinkedBanksScreen";
import NotificationsScreen from "../screens/NotificationScreen";
import PinManagementScreen from "../screens/PinManagementScreen";
import PrivacyPolicyScreen from "../screens/PrivacyPolicyScreen";
import ProfileDetailsScreen from "../screens/ProfileDetailsScreen";
import ReportProblemScreen from "../screens/ReportProblemScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";
import ResetPinScreen from "../screens/ResetPinScreen";
import SecurityScreen from "../screens/SecurityScreen";
import SendMoneyScreen from "../screens/SendMoneyScreen";
import StatementViewerScreen from "../screens/StatementViewerScreen";
import TermsOfServiceScreen from "../screens/TermsOfServiceScreen";
import TransactionDetailScreen from "../screens/TransactionDetailScreen";
import VerificationScreen from "../screens/VerificationScreen";
import VerifyBvnScreen from "../screens/VerifyBvnScreen";
import VerifyNinScreen from "../screens/VerifyNinScreen";
import VerifyPhoneScreen from "../screens/VerifyPhoneScreen";
import WithdrawScreen from "../screens/WithdrawScreen";
import YourDevicesScreen from "../screens/YourDevicesScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="Splash"
    >
      {/* ✅ Entry */}
      <Stack.Screen name="Splash" component={SplashScreen} />

      {/* ✅ Chime-style onboarding (only for logged-out users) */}
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />

      {/* Auth flow */}
      <Stack.Screen name="Auth" component={AuthStack} />

      {/* Main tabs */}
      <Stack.Screen name="MainTabs" component={MainTabs} />

      {/* Extra screens */}
      <Stack.Screen
        name="PinManagement"
        component={PinManagementScreen}
        options={{
          headerShown: true,
          title: "Manage PIN",
          gestureEnabled: false,
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="SendMoney"
        component={SendMoneyScreen}
        options={{ headerShown: true, title: "Send Money" }}
      />
      <Stack.Screen
        name="Withdraw"
        component={WithdrawScreen}
        options={{ headerShown: true, title: "Cash Out" }}
      />
      <Stack.Screen
        name="AddCash"
        component={AddCashScreen}
        options={{ headerShown: true, title: "Add Cash" }}
      />
      <Stack.Screen
        name="ProfileDetails"
        component={ProfileDetailsScreen}
        options={{ headerShown: true, title: "Personal Info" }}
      />
      <Stack.Screen
        name="LinkedBanks"
        component={LinkedBanksScreen}
        options={{ headerShown: true, title: "Linked Banks" }}
      />
      <Stack.Screen
        name="AddBank"
        component={AddBankScreen}
        options={{ headerShown: true, title: "Add Bank" }}
      />
      <Stack.Screen
        name="Security"
        component={SecurityScreen}
        options={{ headerShown: true, title: "Security" }}
      />
      <Stack.Screen
        name="Limits"
        component={LimitsScreen}
        options={{ headerShown: true, title: "Limits" }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ headerShown: true, title: "Notifications" }}
      />
      <Stack.Screen
        name="Appearance"
        component={AppearanceScreen}
        options={{ headerShown: true, title: "Appearance" }}
      />
      <Stack.Screen
        name="HelpSupport"
        component={HelpSupportScreen}
        options={{ headerShown: true, title: "Help & Support" }}
      />
      <Stack.Screen
        name="FaqScreen"
        component={FaqScreen}
        options={{ headerShown: true, title: "FAQ" }}
      />
      <Stack.Screen
        name="ReportProblemScreen"
        component={ReportProblemScreen}
        options={{ headerShown: true, title: "Report a Problem" }}
      />
      <Stack.Screen
        name="ContactSupportScreen"
        component={ContactSupportScreen}
        options={{ headerShown: true, title: "Contact Support" }}
      />
      <Stack.Screen
        name="HelpTopicScreen"
        component={HelpTopicScreen}
        options={{ headerShown: true, title: "Help Topic" }}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{ headerShown: true, title: "About KudiPeak" }}
      />
      <Stack.Screen
        name="YourDevices"
        component={YourDevicesScreen}
        options={{ headerShown: true, title: "Your Devices" }}
      />
      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{ headerShown: true, title: "Transaction" }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{ headerShown: true, title: "Privacy Policy" }}
      />
      <Stack.Screen
        name="TermsOfService"
        component={TermsOfServiceScreen}
        options={{ headerShown: true, title: "Terms of Service" }}
      />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ headerShown: true, title: "Change Password" }}
      />
      <Stack.Screen
        name="Documents"
        component={DocumentsScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AccountStatements"
        component={AccountStatementsScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="StatementViewer"
        component={StatementViewerScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="DocPlaceholder"
        component={({ route, navigation }) => (
          <View
            style={{
              flex: 1,
              backgroundColor: "#fff",
              paddingTop: 60,
              paddingHorizontal: 16,
            }}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginBottom: 12 }}
            >
              <Text style={{ fontWeight: "900" }}>← Back</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 28, fontWeight: "900" }}>
              {route?.params?.title || "Documents"}
            </Text>
            <Text style={{ marginTop: 10, color: "#6B7280" }}>
              Coming soon.
            </Text>
          </View>
        )}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ForgotPin"
        component={ForgotPinScreen}
        options={{ headerShown: true, title: "Forgot PIN" }}
      />

      <Stack.Screen
        name="ResetPin"
        component={ResetPinScreen}
        options={{ headerShown: true, title: "Reset PIN" }}
      />

      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{ headerShown: true, title: "Forgot Password" }}
      />

      <Stack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
        options={{ headerShown: true, title: "Reset Password" }}
      />
      <Stack.Screen
        name="Verification"
        component={VerificationScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
  name="VerifyPhone"
  component={VerifyPhoneScreen}
  options={{
    title: "Verify Phone",
  }}
/>
<Stack.Screen
  name="VerifyBvn"
  component={VerifyBvnScreen}
  options={{
    title: "Verify BVN",
  }}
/>
      <Stack.Screen
        name="VerifyNin"
        component={VerifyNinScreen}
      />
    </Stack.Navigator>
  );
}
