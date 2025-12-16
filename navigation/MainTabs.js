// navigation/MainTabs.js
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

// Screens
import ProfileScreen from "../screens/ProfileScreen";
import MoneyScreen from "../screens/MoneyScreen";
import ActivityScreen from "../screens/ActivityScreen";
import SendMoneyScreen from "../screens/SendMoneyScreen"; // <-- already created earlier
import FundWalletScreen from "../screens/FundWalletScreen"; // <-- you just created
import AddBankScreen from "../screens/AddBankScreen";
import RequestMoneyScreen from "../screens/RequestMoneyScreen";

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
      {
        <Stack.Screen
          name="FundWallet"
          component={FundWalletScreen}
          options={{ title: "Fund Wallet" }}
        />
      }
      <Stack.Screen
        name="SendMoney"
        component={SendMoneyScreen}
        options={{ title: "Send Money" }}
      />
      <Stack.Screen
        name="RequestMoney"
        component={RequestMoneyScreen}
        options={{ title: "Request Money" }}
      />
      <Stack.Screen
        name="AddBank"
        component={AddBankScreen}
        options={{ title: "Add Bank" }}
      />
    </Stack.Navigator>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FFFFFF", // ⬅️ was "#0B0B0C"
          borderTopColor: "#E5E7EB", // ⬅️ was "#1D1F23"
        },
        tabBarActiveTintColor: "#00FF7F",
        tabBarInactiveTintColor: "#8B939E",
        tabBarIcon: ({ color, size }) => {
          const iconSize = 24;
          let iconName = "ellipse-outline";

          if (route.name === "Money") {
            iconName = "wallet-outline";
          } else if (route.name === "Activity") {
            iconName = "swap-vertical-outline";
          } else if (route.name === "Profile") {
            iconName = "person-outline";
          }

          return <Ionicons name={iconName} size={iconSize} color={color} />;
        },
      })}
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
