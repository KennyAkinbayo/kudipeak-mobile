import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AuthStack from "./AuthStack";
import MainTabs from "./MainTabs";

// 👇 add these new imports

import PinManagementScreen from "../screens/PinManagementScreen";
import SendMoneyScreen from "../screens/SendMoneyScreen";
import WithdrawScreen from "../screens/WithdrawScreen";
import AddCashScreen from "../screens/AddCashScreen";
import ProfileDetailsScreen from "../screens/ProfileDetailsScreen";
import LinkedBanksScreen from "../screens/LinkedBanksScreen";
import SecurityScreen from "../screens/SecurityScreen";
import LimitsScreen from "../screens/LimitsScreen"; // ⬅️ NEW
import AddBankScreen from "../screens/AddBankScreen";
import NotificationsScreen from "../screens/NotificationScreen";
import AppearanceScreen from "../screens/AppearanceScreen";
import HelpSupportScreen from "../screens/HelpSupportScreen";
import AboutScreen from "../screens/AboutScreen";
import YourDevicesScreen from "../screens/YourDevicesScreen"; // ⬅️ ADD THIS
import TransactionDetailScreen from "../screens/TransactionDetailScreen";
import PrivacyPolicyScreen from "../screens/PrivacyPolicyScreen";
import TermsOfServiceScreen from "../screens/TermsOfServiceScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="Auth"
    >
      {/* Auth flow */}
      <Stack.Screen name="Auth" component={AuthStack} />
      {/* Main tabs */}
      <Stack.Screen name="MainTabs" component={MainTabs} />
      {/* Additional stack screens */}
      <Stack.Screen
        name="PinManagement"
        component={PinManagementScreen}
        options={{ headerShown: true, title: "Manage PIN" }}
      />
      {/* 🔹 Send money and withdraw screens */}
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
        options={{ title: "Add Bank" }}
      />

      <Stack.Screen
        name="Security"
        component={SecurityScreen}
        options={{ headerShown: true, title: "Security" }}
      />

      {/* ⬇️ NEW: Limits screen */}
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
        name="About"
        component={AboutScreen}
        options={{ headerShown: true, title: "About TapPay" }}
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
        name="YourDevices"
        component={YourDevicesScreen}
        options={{ headerShown: true, title: "Your Devices" }}
      />

      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
