// navigation/MainTabs.js
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import ProfileScreen from "../screens/ProfileScreen";
import MoneyScreen from "../screens/MoneyScreen";
import ActivityScreen from "../screens/ActivityScreen";
import SendMoneyScreen from "../screens/SendMoneyScreen"; // <-- already created earlier
import FundWalletScreen from "../screens/FundWalletScreen"; // <-- you just created
import AddBankScreen from "../screens/AddBankScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

/**
 * A stack that lives inside the Money tab:
 * Money -> (Fund Wallet / Send Money)
 */
function MoneyStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MoneyHome"
        component={MoneyScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FundWallet"
        component={FundWalletScreen}
        options={{ title: "Fund Wallet" }}
      />
      <Stack.Screen
        name="SendMoney"
        component={SendMoneyScreen}
        options={{ title: "Send Money" }}
      />
    </Stack.Navigator>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: "#0B0B0C", borderTopColor: "#1D1F23" },
        tabBarActiveTintColor: "#00FF7F",
        tabBarInactiveTintColor: "#8B939E",
      }}
    >
      {/* Money tab uses the stack above */}
      <Tab.Screen
        name="Money"
        component={MoneyStack}
        options={{ title: "Money" }}
      />

      {/* Activity can stay as a single-screen tab */}
      <Tab.Screen
        name="Activity"
        component={ActivityScreen}
        options={{ title: "Activity" }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}
